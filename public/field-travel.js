// Scheduled excursions for existing local herbalists. Shared world clock,
// no background simulation or per-client random state. Map-level paths only.
import {npcs,npcSchedule,roles} from "./npcs.js";
import {sites} from "./locations.js";
import {location,city,distance,validPoint} from "./world.js";
import {makePath,pointAlong} from "./npc-travel.js";
import {nameHash} from "./data/tamriel-names.js";
import {postponeFieldTrip} from "./npc-behavior.js";
import {LIVING_WORLD_EPOCH} from "./npc-life.js";
export const FIELD_EPOCH=LIVING_WORLD_EPOCH;
export const FIELD_SPEED=.025;
const HOUR=60000,DAY=24*HOUR,starts=8*HOUR,ends=15*HOUR;
const destinations=new Map(),residents=new Set(),places=new Set();
for(const n of npcs){
 if(n.role!=="herbalist"||n.travel||n.migration||places.has(n.place))continue;
 const home=location(n.place),hold=city(n.place)?home.id:home.hold;
 const options=sites.filter(p=>p.hold===hold&&["grove","pass","landmark","shrine"].includes(p.type)&&p.id!==n.place&&distance(home,p)>=1.2&&distance(home,p)<=4.1).sort((a,b)=>a.id.localeCompare(b.id));
 if(!options.length)continue;
 places.add(n.place);residents.add(n.id);destinations.set(n.id,Object.freeze(options));
}
export const fieldResidents=Object.freeze(npcs.filter(n=>residents.has(n.id)));
export const isFieldResident=n=>residents.has(n?.id);
const cache=new Map();
export function fieldPlan(n,now,baseMotion){
 if(now<FIELD_EPOCH||!isFieldResident(n))return null;
 const day=Math.floor(now/DAY),key=n.id+":"+day;
 if(cache.has(key))return cache.get(key);
 let result=null;
 if((day+nameHash(n.id))%2===0){
  const start=day*DAY+starts,end=day*DAY+ends,a=baseMotion(n,start),b=baseMotion(n,end-1);
  // Respect regular work shifts and existing indoor routines.
  if(!postponeFieldTrip(start,n.place)&&a.available&&b.available&&!a.interior&&!b.interior&&!a.moving&&!b.moving&&distance(a.position,b.position)<1e-8&&npcSchedule(n,start).activity===roles[n.role].work&&npcSchedule(n,end-1).activity===roles[n.role].work){
   const pool=destinations.get(n.id),target=pool[nameHash(key)%pool.length],point={x:target.x,y:target.y},out=makePath([{...a.position},point]),back=makePath([...out.points].reverse());
   const duration=Math.ceil(out.length/FIELD_SPEED*1000);
   if(validPoint(point)&&duration*2+30000<=end-start)result=Object.freeze({id:key,target:target.id,name:target.name,home:n.place,start,end,arrive:start+duration,depart:end-duration,out,back});
  }
 }
 cache.set(key,result);if(cache.size>1024)cache.delete(cache.keys().next().value);
 return result;
}
export function fieldMotion(n,base,now,baseMotion){
 if(!isFieldResident(n)||now<FIELD_EPOCH)return base;
 const hour=now%DAY;if(hour<starts||hour>=ends)return base;
 const p=fieldPlan(n,now,baseMotion);if(!p||now<p.start||now>=p.end)return base;
 const phase=now<p.arrive?"outbound":now<p.depart?"collect":"return";
 const path=phase==="return"?p.back:p.out;
 const progress=phase==="outbound"?(now-p.start)/(p.arrive-p.start):phase==="return"?(now-p.depart)/(p.end-p.depart):1;
 const position=pointAlong(path,progress),{routine,social,socialAnchor,interior,...rest}=base;
 return {...rest,position,destination:{...path.points.at(-1)},place:null,home:n.place,visible:true,available:false,travelling:true,guest:false,moving:phase!=="collect",activity:phase==="collect"?"Собирает травы":phase==="return"?"Возвращается с травами":"Идёт за травами",location:p.name+" · вне дорог",remainingMs:phase==="outbound"?p.arrive-now:phase==="return"?p.end-now:p.depart-now,fieldTrip:{id:p.id,target:p.target,phase,home:p.home,ends:p.end}};
}
