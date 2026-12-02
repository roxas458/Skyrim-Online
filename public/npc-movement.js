// Deterministic local paths shared by server and browser. Not original Skyrim navigation meshes.
import {location,distance,mapAspect} from "./world.js";
import {npcs,npcSchedule,npcsAt,roles} from "./npcs.js";
export const NPC_WALK_SPEED=0.045;
export const NPC_DETAIL_ZOOM=4;
const HOUR=60000,TAU=2*Math.PI;
const anchors=new Map(),groups=new Map();
for(const npc of npcs){
 if(!groups.has(npc.place))groups.set(npc.place,npcsAt(npc.place));
 const group=groups.get(npc.place),center=location(npc.place);
 const i=group.indexOf(npc),a=TAU*(i+.35)/group.length;
 const point=(angle,r)=>Object.freeze({x:center.x+Math.cos(angle)*r/mapAspect,y:center.y+Math.sin(angle)*r});
 anchors.set(npc.id,Object.freeze({home:point(a,.64),work:point(a+.55,.32),leisure0:point(a+1.30,.56),leisure1:point(a+2.10,.48)}));
}
export function npcAnchors(npc){return anchors.get(npc.id);}
function destination(npc,t){
 const s=npcSchedule(npc,t),a=npcAnchors(npc);
 if(!s.available)return a.home;
 if(s.activity===roles[npc.role].work)return a.work;
 return Math.floor(t/HOUR)%2===0?a.leisure0:a.leisure1;
}
export function npcMotion(npc,now){
 const hour=Math.floor(now/HOUR)*HOUR,s=npcSchedule(npc,now);
 const from=destination(npc,hour-1),to=destination(npc,hour);
 const duration=Math.ceil(distance(from,to)/NPC_WALK_SPEED*1000);
 const progress=duration?Math.max(0,Math.min(1,(now-hour)/duration)):1;
 const moving=progress<1;
 return {
  position:moving?{x:from.x+(to.x-from.x)*progress,y:from.y+(to.y-from.y)*progress}:{...to},
  moving,visible:s.available||moving,available:s.available,
  activity:moving?(s.available?"Идёт · "+s.location:"Возвращается домой"):s.activity,
  location:s.location,until:s.until,destination:{...to},remainingMs:moving?Math.max(0,hour+duration-now):0
 };
}
export function npcMapEntries(now,zoom){
 const entries=[];
 for(const [place,group] of groups){
  const motions=group.map(npc=>({npc,motion:npcMotion(npc,now)}));
  if(zoom<NPC_DETAIL_ZOOM){
   const count=motions.filter(x=>x.motion.visible).length;
   entries.push({kind:"cluster",id:"group:"+place,place,name:location(place).name,position:location(place),count,total:group.length});
  }else for(const {npc,motion} of motions){
   if(motion.visible)entries.push({kind:"resident",id:npc.id,place,name:npc.name,role:roles[npc.role].name,...motion});
  }
 }
 return entries;
}
