import {location} from "./world.js";
import {npcs} from "./npcs.js";
import {npcTravelPlan} from "./npc-movement.js";
import {TRAVEL_CYCLE} from "./npc-travel.js";
import {caravans,arrivalAtOrBefore,scheduledCaravanPlan} from "./caravans.js";
import {eventAt} from "./world-events.js";
import {WORLD_DAY} from "./world-calendar.js";
const mod=(n,m)=>((n%m)+m)%m;
const travellers=npcs.filter(n=>n.travel||n.migration);
export function rumoursAt(place,now){
 if(!location(place))return [];
 const result=new Map();
 function report(from,depart,arrive,carrier,kind){
  if(arrive>now||now-arrive>=2*WORLD_DAY)return;
  const e=eventAt(from,depart);if(!e)return;
  const old=result.get(e.id);
  if(!old||old.arrived<arrive)result.set(e.id,{id:e.id,origin:from,place,carrier,kind,arrived:arrive,title:e.title,news:e.news,end:e.end});
 }
 for(const n of travellers){
  const p=npcTravelPlan(n);if(!p||p.to!==place&&p.from!==place)continue;
  const start=now-mod(now+p.offset,TRAVEL_CYCLE);
  for(const s of [start-TRAVEL_CYCLE,start]){
   if(p.to===place)report(p.from,s+p.depart,s+p.arrive,n.name,"traveller");
   if(p.from===place)report(p.to,s+p.returnAt,s+p.homeAt,n.name,"traveller");
  }
 }
 for(const c of caravans)if(c.to===place){const arrival=arrivalAtOrBefore(c,now),p=scheduledCaravanPlan(c,arrival);report(c.from,p.start+p.depart,arrival,c.name,"caravan");}
 return [...result.values()].sort((a,b)=>b.arrived-a.arrived||a.id.localeCompare(b.id)).slice(0,6);
}
export function rumourText(r,now){return (r.kind==="caravan"?"С торговым обозом":"От путника")+" «"+r.carrier+"» пришли вести из поселения "+location(r.origin).name+": "+r.title.toLowerCase()+". "+(r.end<=now?"Это недавнее событие уже завершилось.":r.news);}
