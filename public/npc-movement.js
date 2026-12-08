// Deterministic local paths shared by server and browser. Not original Skyrim navigation meshes.
import {location,distance,mapAspect} from "./world.js";
import {npcs,npcSchedule,npcsAt,roles} from "./npcs.js";
import {travellerMotion,travellerPlan} from "./npc-travel.js";
import {householdFor,socialEvent} from "./households.js";
import {eventAt} from "./world-events.js";
import {npcRoutine,LIVING_WORLD_EPOCH} from "./npc-life.js";
import {residentGathering} from "./settlement-routines.js";
import {factionSchedule} from "./faction-schedule.js";
import {chooseLeisure,travelBehavior,BEHAVIOR_EPOCH} from "./npc-behavior.js";
import {fieldMotion,fieldPlan,isFieldResident} from "./field-travel.js";
import {socialMotion,socialPlans,socialConnections} from "./social-ai.js";
import {roomNPC,buildingById} from "./interiors.js";
export const NPC_WALK_SPEED=0.025;
export const NPC_DETAIL_ZOOM=4;
const HOUR=60000,TAU=2*Math.PI;
const anchors=new Map(),groups=new Map();
for(const npc of npcs){
 if(!groups.has(npc.place))groups.set(npc.place,npcsAt(npc.place));
 const all=groups.get(npc.place),extra=npc.guildMember?"guild":npc.wildernessResident||npc.nightInn?"extra":"old",group=all.filter(n=>!!n.generated===!!npc.generated&&(n.guildMember?"guild":n.wildernessResident||n.nightInn?"extra":"old")===extra),center=location(npc.place);
 const i=group.indexOf(npc),a=TAU*(i+.35)/group.length+(npc.generated?.17:0);
 const point=(angle,r)=>{const radius=npc.localResident?r*.45:r;return Object.freeze({x:center.x+Math.cos(angle)*radius/mapAspect,y:center.y+Math.sin(angle)*radius});};
 anchors.set(npc.id,Object.freeze({home:point(a,.64),work:point(a+.55,.32),leisure0:point(a+1.30,.56),leisure1:point(a+2.10,.48)}));
}
// Relatives share a home anchor; tiny offsets at social gatherings keep markers distinct.
for(const npc of npcs){
 const family=householdFor(npc.id);if(!family)continue;
 const old=anchors.get(npc.id),home=anchors.get(family.members[0].id).home;
 anchors.set(npc.id,Object.freeze({...old,home}));
}
export function npcAnchors(npc){return anchors.get(npc.id);}
function socialPoint(npc,event){
 if(event.kind==="celebration"){const center=location(npc.place),p=anchors.get(npc.id).leisure1;return {x:center.x+(p.x-center.x)*.36,y:center.y+(p.y-center.y)*.36};}
 const p=anchors.get(event.anchor).leisure1,i=householdFor(npc.id).members.indexOf(npc);
 // Offsets point inward so all positions remain within the local radius.
 const center=location(npc.place),factor=event.kind==="friend"?(npc.id===event.anchor?.84:.96):.84+i*.035;
 return {x:center.x+(p.x-center.x)*factor,y:center.y+(p.y-center.y)*factor};
}
function localSocial(npc,t){
 const s=npcSchedule(npc,t),event=eventAt(npc.place,t),hour=Math.floor(t/HOUR)%24;
 if(npc.generated&&s.available&&s.activity!==roles[npc.role].work&&hour>=16&&hour<19&&["fair","festival","harvest"].includes(event?.type))return {kind:"celebration",label:event.title,anchor:npc.id};
 return s.available&&s.activity!==roles[npc.role].work?socialEvent(npc,Math.floor(t/HOUR)%24):null;
}
const leisureCache=new WeakMap();
function localRoutine(npc,t,event){
 const routine=npcRoutine(npc,t,event);
 if(!routine||t<BEHAVIOR_EPOCH)return routine;
 const hour=Math.floor(t/HOUR)*HOUR;
 let cache=leisureCache.get(npc);if(!cache){cache=new Map();leisureCache.set(npc,cache);}
 if(cache.has(hour))return cache.get(hour);
 const publicRoom=buildingById(npc.place+"-inn")||buildingById(npc.place+"-hall");
 const result=chooseLeisure(npc,hour,routine,npcAnchors(npc),publicRoom);
 cache.set(hour,result);if(cache.size>2)cache.delete(cache.keys().next().value);return result;
}
const destinationCache=new WeakMap();
function destination(npc,t){
 // Only the two exact hour-boundary destinations are cached. No time rounding of motion.
 let cache=destinationCache.get(npc);if(!cache){cache=new Map();destinationCache.set(npc,cache);}
 if(cache.has(t))return cache.get(t);
 const result=calculateDestination(npc,t);cache.set(t,result);if(cache.size>2)cache.delete(cache.keys().next().value);return result;
}
function calculateDestination(npc,t){
 const s=npcSchedule(npc,t),a=npcAnchors(npc);
 if(!s.available)return a.home;
 const faction=factionSchedule(npc,t,s);
 if(faction)return buildingById(faction.building).door;
 const civic=residentGathering(npc,t,buildingById);
 if(civic)return civic.building?buildingById(civic.building).door:civic.target;
 const routine=localRoutine(npc,t,localSocial(npc,t));
 const inside=roomNPC(npc,{place:npc.place,available:s.available,routine},t,s.activity===roles[npc.role].work);
 if(inside)return buildingById(inside.building).door;
 if(s.activity===roles[npc.role].work)return a.work;
 const event=localSocial(npc,t);if(event)return socialPoint(npc,event);
 if(routine?.destinationKey)return a[routine.destinationKey];
 return Math.floor(t/HOUR)%2===0?a.leisure0:a.leisure1;
}
export function npcTravelPlan(npc){return travellerPlan(npc,npcAnchors(npc)?.home);}
function outdoorMotion(npc,now){
 if(npc.travel||npc.migration)return travellerMotion(npc,now,npcAnchors(npc).home);
 const hour=Math.floor(now/HOUR)*HOUR,s=npcSchedule(npc,now);
 const from=destination(npc,hour-1),to=destination(npc,hour);
 const duration=Math.ceil(distance(from,to)/NPC_WALK_SPEED*1000);
 const progress=duration?Math.max(0,Math.min(1,(now-hour)/duration)):1;
 const moving=progress<1,event=localSocial(npc,now),faction=factionSchedule(npc,now,s),civic=faction?null:residentGathering(npc,now,buildingById),routine=faction||civic?null:localRoutine(npc,now,event);
 return {
  position:moving?{x:from.x+(to.x-from.x)*progress,y:from.y+(to.y-from.y)*progress}:{...to},
  moving,visible:s.available||moving,available:s.available,place:npc.place,home:npc.place,guest:false,travelling:false,
  activity:moving?(s.available?"Идёт · "+(faction?npc.workplace:civic?civic.label:event?.label||s.location):"Возвращается домой"):(faction?.label||civic?.label||event?.label||s.activity),
  location:faction?npc.workplace:civic?(civic.building?buildingById(civic.building).name:"Площадь"):event?event.kind==="family"?"Семейный двор":event.kind==="celebration"?"Площадь":"Место встречи":s.location,...(civic?{civic,social:"civic",socialAnchor:civic.id}:event?{social:event.kind}:{}),...(!civic&&event&&now>=LIVING_WORLD_EPOCH?{socialAnchor:event.anchor}:{}),...(faction?{faction}:{}),...(routine?{routine}:{}),...(routine?.behavior?{behavior:routine.behavior}:{}),until:s.until,destination:{...to},remainingMs:moving?Math.max(0,hour+duration-now):0
 };
}
export function baseNpcMotion(npc,now){const m=outdoorMotion(npc,now),inside=roomNPC(npc,m,now,m.activity===roles[npc.role].work);return inside?{...m,interior:inside,location:inside.name}:m;}
export function npcMotion(npc,now){const base=baseNpcMotion(npc,now),field=fieldMotion(npc,base,now,baseNpcMotion),motion=field===base?socialMotion(npc,base,now,baseNpcMotion):field;
 const behavior=travelBehavior(npc,motion,now);return behavior?{...motion,behavior}:motion;}
export function npcFieldPlan(npc,now){return fieldPlan(npc,now,baseNpcMotion);}
export function npcSocialPlans(place,now){return socialPlans(place,now,baseNpcMotion);}
export function npcSocialConnections(npc,now){return socialConnections(npc,now,baseNpcMotion);}
// Exact-time index: all settlement reads for one simulation tick share the same positions.
let presenceTime=null,presenceIndex=new Map();
export function npcsPresent(place,now){
 if(presenceTime!==now){const index=new Map();for(const n of npcs){const p=n.travel||n.migration||isFieldResident(n)?npcMotion(n,now).place:n.place;if(!index.has(p))index.set(p,[]);index.get(p).push(n);}presenceTime=now;presenceIndex=index;}
 return [...(presenceIndex.get(place)||[])];
}
export function npcMapEntries(now,zoom,inViewport=()=>true){
 const entries=[],motions=new Map([...groups.keys()].filter(place=>inViewport(location(place),.75)).map(place=>[place,[]])),travelling=[];
 for(const npc of npcs){
  // Field workers and travellers can leave the home viewport.
  if(!npc.travel&&!npc.migration&&!isFieldResident(npc)&&!inViewport(location(npc.place),.75))continue;
  const motion=npcMotion(npc,now),entry={npc,motion};
  if(motion.travelling)travelling.push(entry);
  else if(motions.has(motion.place))motions.get(motion.place).push(entry);
 }
 const marker=({npc,motion})=>({kind:"resident",id:npc.id,name:npc.name,role:roles[npc.role].name,...motion});
 for(const [place,present] of motions){
  if(zoom<NPC_DETAIL_ZOOM){
   const count=present.filter(x=>x.motion.visible&&!x.motion.interior).length;
   entries.push({kind:"cluster",id:"group:"+place,place,name:location(place).name,position:location(place),count,total:present.length});
  }else for(const entry of present)if(entry.motion.visible&&!entry.motion.interior)entries.push(marker(entry));
 }
 // Long-distance travelers remain individually visible at every zoom level.
 for(const entry of travelling)entries.push(marker(entry));
 return entries.filter(e=>inViewport(e.position));
}
