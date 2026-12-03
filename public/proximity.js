import {distance,worldPosition,nearbyLocation,walkingSeconds,pointOf,mapAspect} from "./world.js";
import {npcMotion,npcsPresent} from "./npc-movement.js";
export const TALK_RADIUS=.18,HEAR_RADIUS=.45;
export function interactionState(hero,npc,now,motion=npcMotion(npc,now)){
 const position=hero?worldPosition(hero,now):null,range=position?distance(position,motion.position):Infinity;
 const local=!!position&&!!motion.place&&nearbyLocation(position)?.id===motion.place&&!motion.travelling;
 const near=local&&motion.available&&range<=TALK_RADIUS;
 return {motion,range,local,near,canTalk:near&&!hero.journey,canApproach:local&&motion.available&&!near};
}
// Choose a reachable future position instead of teleporting the hero to a moving NPC.
// All candidates must stay in the same settlement and be available at arrival.
export function approachPoint(hero,npc,now){
 const s=interactionState(hero,npc,now);if(!s.canApproach)return null;
 const from=worldPosition(hero,now);
 for(let sec=1;sec<=35;sec++){
  const t=now+sec*1000,m=npcMotion(npc,t);
  if(!m.available||m.place!==s.motion.place||m.travelling)continue;
  const target=pointOf(m.position),walk=walkingSeconds(from,target,hero.race);
  if(walk>sec||distance(from,target)<=.05||nearbyLocation(target)?.id!==m.place)continue;
  const arrival=npcMotion(npc,now+walk*1000);
  if(arrival.available&&arrival.place===m.place&&distance(target,arrival.position)<=TALK_RADIUS*.75)return target;
 }
 return null;
}
export function nearbyResidents(hero,now,radius=HEAR_RADIUS){
 if(!hero)return [];
 const pos=worldPosition(hero,now),place=nearbyLocation(pos)?.id;if(!place)return [];
 return npcsPresent(place,now).map(npc=>{const motion=npcMotion(npc,now);return {npc,motion,range:distance(pos,motion.position)};}).filter(e=>e.motion.visible&&e.motion.available&&!e.motion.travelling&&e.range<=radius).sort((a,b)=>a.range-b.range||a.npc.id.localeCompare(b.npc.id));
}
export function ringGeometry(radius){return {width:2*radius/mapAspect,height:2*radius};}
