import {settlementSummary} from "../../public/economy.js";
import {communityPlaces} from "../../public/community-economy.js";
import {location,city} from "../../public/world.js";
import {npcs,npcsAt} from "../../public/npcs.js";
import {npcMotion} from "../../public/npc-movement.js";
import {eventAt} from "../../public/world-events.js";
import {regionalClimate} from "../../public/regional-weather.js";
import {developmentState,projectsFor,projectProgress} from "../../public/development.js";
import {advanceWorld} from "./world-simulation.js";
import {readDevelopment} from "./market-store.js";
import {readCivilWar} from "./civil-war-state.js";
import {provinceCondition} from "../../public/provinces.js";
const q=(db,sql,...args)=>db.prepare(sql).bind(...args);
function describe(place,now,row){
 const summary=settlementSummary(place,now);if(!summary)return null;
 const state=row?developmentState(place,row.development):null,event=eventAt(place,now),weather=regionalClimate(now,place);
 return {id:place,kind:city(place)?"capital":location(place).type,hold:city(place)?.id||location(place).hold,name:summary.name,summary,prosperity:state?.prosperity??null,treasury:state?.treasury??null,community:state?.community??null,revision:row?.revision??null,projects:state?projectsFor(place).map(p=>({id:p.id,name:p.name,progress:projectProgress(state,p),total:p.quantity})):[],event:event?{title:event.title,end:event.end}:null,weather:{weather:weather.weather,temperature:weather.temperature}};
}
export async function settlementDirectory(db,now){
 // Sample at one server time. Do not send all NPC details in every websocket snapshot.
 await advanceWorld(db,now);
 const rows=(await q(db,"SELECT place,revision,state FROM market_warehouse").all()).results;
 const by=new Map(rows.map(r=>[r.place,{revision:r.revision,development:JSON.parse(r.state).development}]));
 const war=(await readCivilWar(db,now)).state;
 const settlements=communityPlaces.map(id=>({...describe(id,now,by.get(id)),province:provinceCondition(war,id)})).filter(Boolean).map(({community,projects,summary,...r})=>({...r,summary:{total:summary.total,homeTotal:summary.homeTotal,guests:summary.guests,away:summary.away,working:summary.working,industry:summary.industry,publicLife:{phase:summary.publicLife.phase,streets:summary.publicLife.streets,inside:summary.publicLife.inside,gatherings:summary.publicLife.gatherings.length}},wellbeing:community?.wellbeing??null}));
 return {now,settlements,population:npcs.length,travelling:npcs.filter(n=>npcMotion(n,now).travelling).length};
}
export async function settlementLife(db,place,now){
 if(!communityPlaces.includes(place))return null;
 const row=await readDevelopment(db,place,now),data=describe(place,now,{development:row.state,revision:row.revision});
 if(!data)return null;
 const journeys=npcs.filter(n=>n.travel||n.migration).flatMap(n=>{const m=npcMotion(n,now);return m.trip&&(m.trip.from===place||m.trip.to===place)?[{id:n.id,name:n.name,from:m.trip.from,to:m.trip.to,purpose:m.trip.purpose,stage:m.trip.stage,nextIn:m.trip.nextIn}]:[];});
 const war=(await readCivilWar(db,now)).state;
 return {...data,now,journeys,province:provinceCondition(war,place)};
}
