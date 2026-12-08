// Sample visible outdoor residents only for observation, not for core wildlife
// motion. This prevents a feedback loop with NPC decisions based on wildlife.
import {npcMapEntries} from "./npc-movement.js";
import {distance,mapAspect} from "./world.js";
import {predatorSpecies,warySpecies} from "./wildlife-behaviour.js";
import {CREATURE_EPOCH} from "./creature-ai.js";
const CELL=2,SAMPLE=15000,RANGE=.65,cache=new Map();
export function creatureAwareness(m,now){
 if(now<CREATURE_EPOCH||!m.active||m.category==="aquatic"||m.category==="air")return m.awareness||null;
 if(m.awareness)return m.awareness;
 const x=Math.floor(m.position.x/CELL),y=Math.floor(m.position.y/CELL),t=Math.floor(now/SAMPLE)*SAMPLE,key=t+":"+x+":"+y;
 let residents=cache.get(key);
 if(!residents){
  const center={x:(x+.5)*CELL,y:(y+.5)*CELL},reach=RANGE+Math.hypot(mapAspect,1)*CELL/2;
  residents=npcMapEntries(t,8,(p,margin=0)=>distance(p,center)<=reach+margin).filter(n=>n.kind==="resident"&&n.visible&&!n.interior);
  cache.set(key,residents);if(cache.size>128)cache.delete(cache.keys().next().value);
 }
 const near=residents.map(n=>({n,range:distance(n.position,m.position)})).filter(e=>e.range<=RANGE).sort((a,b)=>a.range-b.range||a.n.id.localeCompare(b.n.id))[0];
 if(!near)return null;
 return {id:near.n.id,name:near.n.name,label:m.category==="domestic"?"Замечает знакомое присутствие":warySpecies.has(m.species)?"Насторожилось при появлении путника":predatorSpecies.has(m.species)||m.species==="giant"?"Следит за путником":"Замечает прохожего",kind:"npc"};
}
