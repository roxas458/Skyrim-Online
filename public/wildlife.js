import {perkBonus} from "./data/perks.js";
import {species,habitats} from "./data/wildlife.js";
import {distance,worldPosition,nearbyLocation,validPoint,mapAspect} from "./world.js";
import {creatureRoute,CREATURE_EPOCH} from "./creature-ai.js";
import {WORLD_HOUR} from "./world-calendar.js";
import {routineClock,activityFor,behaviourLabels,groupSpecies,predatorSpecies,warySpecies,reactionLabels} from "./wildlife-behaviour.js";
import {regions,regionFor} from "./regional-weather.js";
export {species,habitats};
export const OBSERVE_RADIUS=1.6;
const hash=s=>[...s].reduce((n,c)=>Math.imul(n^c.charCodeAt(0),16777619)>>>0,2166136261);
const unit=s=>hash(s)/4294967296;
const mod=(n,m)=>((n%m)+m)%m;
const clamp=n=>Math.min(96,Math.max(4,n));
const speciesIndex=new Map(species.map(s=>[s.id,s])),habitatIndex=new Map(habitats.map(h=>[h.id,h]));
const herdSpecies=new Set(["giant","mammoth"]);
const domestic=new Set(["chicken","cow","dog","horse"]);
const aquatic=new Set(["salmon","slaughterfish"]);
export function wildlifeCategory(id){return herdSpecies.has(id)?"herd":domestic.has(id)?"domestic":aquatic.has(id)?"aquatic":id==="hawk"?"air":"wild";}
export function wildlifeSymbol(id){return ({giant:"♟",mammoth:"◈",horse:"♞",cow:"♧",chicken:"✿",dog:"◇",salmon:"≈",slaughterfish:"≈",hawk:"⌃",frostspider:"✳"})[id]||"◇";}
export const speciesById=id=>speciesIndex.get(id);
export const habitatById=id=>habitatIndex.get(id);
export const wildlife=Object.freeze(habitats.flatMap(h=>h.members.map((type,i)=>Object.freeze({id:h.id+"-"+(i+1),species:type,habitat:h.id,region:h.region}))));
const wildlifeIndex=new Map(wildlife.map(w=>[w.id,w])),byHabitat=new Map(habitats.map(h=>[h.id,[]]));
for(const w of wildlife)byHabitat.get(w.habitat).push(w);
export const wildlifeById=id=>wildlifeIndex.get(id);
function waypoint(h,id,slot){
 const angle=unit(id+":angle:"+slot)*Math.PI*2;
 const radius=h.site?(.16+unit(id+":radius:"+slot)*.44):(.25+unit(id+":radius:"+slot)*.9);
 return {x:clamp(h.x+Math.cos(angle)*radius),y:clamp(h.y+Math.sin(angle)*radius)};
}
function legacyMotion(w,now){
 const h=habitatById(w.habitat),s=speciesById(w.species),routine=routineClock(s.cycle,now),active=routine.active;
 const period=4*WORLD_HOUR,slot=Math.floor(routine.clock/period),fraction=mod(routine.clock,period)/period;
 const category=wildlifeCategory(w.species),herd=h.kind==="herd"&&category==="herd";
 const pack=groupSpecies.has(w.species)&&h.members.filter(id=>id===w.species).length>1;
 const group=herd?h.id:pack?h.id+":"+w.species:null;
 const groupId=group?group+":motion":w.id;
 const a=waypoint(h,groupId,slot),b=waypoint(h,groupId,slot+1);
 // Keep continuity across schedule boundaries; activity label does not teleport an entity.
 let position={x:a.x+(b.x-a.x)*fraction,y:a.y+(b.y-a.y)*fraction};
 if(group){
  const angle=unit(w.id+":formation")*Math.PI*2,r=.12+unit(w.id+":spacing")*.28;
  position={x:position.x+Math.cos(angle)*r,y:position.y+Math.sin(angle)*r};
 }
 if(category==="domestic"||category==="aquatic"){const scale=category==="domestic"?.3:.5;position={x:h.x+(position.x-h.x)*scale,y:h.y+(position.y-h.y)*scale};}
 if(!h.site&&category!=="domestic"&&category!=="aquatic"&&nearbyLocation(position))position={x:position.x+.85,y:position.y+.85};
 if(!validPoint(position))position={x:clamp(h.x),y:clamp(h.y)};
 const activity=activityFor(s,category,group,now),behavior=behaviourLabels[activity];
 return {...w,name:s.name,kind:s.kind,category,group,position,behavior,activity,active};
}
const transitionPositions=new Map();
function baseMotion(w,now){
 if(now<CREATURE_EPOCH)return legacyMotion(w,now);
 const h=habitatById(w.habitat),s=speciesById(w.species),category=wildlifeCategory(w.species);
 const herd=h.kind==="herd"&&category==="herd",pack=groupSpecies.has(w.species)&&h.members.filter(id=>id===w.species).length>1;
 const group=herd?h.id:pack?h.id+":"+w.species:null;
 let origin=transitionPositions.get(w.id);if(!origin){origin=legacyMotion(w,CREATURE_EPOCH).position;transitionPositions.set(w.id,origin);}
 const route=creatureRoute(w,h,s,category,group,now,origin);
 return {...w,name:s.name,kind:s.kind,category,group,...route,behavior:behaviourLabels[route.activity]};
}
function socialMotion(m,neighbours){
 const companions=m.group?neighbours.filter(n=>n.group===m.group&&n.id!==m.id).length:0;
 const threat=m.active&&warySpecies.has(m.species)?neighbours.find(n=>n.active&&predatorSpecies.has(n.species)&&distance(m.position,n.position)<.9):null;
 const alert=!!threat;
 return {...m,companions,...(m.goal&&threat?{awareness:{id:threat.id,name:threat.name,label:"Насторожилось"}}:{}),social:alert?"Замечает хищника поблизости":companions?("Рядом с группой · "+companions):null};
}
export function wildlifeMotion(w,now){const m=baseMotion(w,now);return socialMotion(m,byHabitat.get(w.habitat).map(n=>n.id===w.id?m:baseMotion(n,now)));}
// Conservative bound: waypoint radius 1.15 + formation .40 + settlement offset .85.
export const HABITAT_MARGIN=3.0;
export function wildlifeEntries(now,includeHabitat=()=>true){
 return habitats.filter(includeHabitat).flatMap(h=>{const group=byHabitat.get(h.id).map(w=>baseMotion(w,now));return group.map(m=>socialMotion(m,group));});
}
// Personal observation only: world coordinates are never changed by a viewer.
export function wildlifeReaction(m,hero,now){
 if(!hero||hero.interior)return null;
 return reactionAtRange(m,distance(worldPosition(hero,now),m.position));
}
function reactionAtRange(m,range){
 if(range>1.6)return null;
 const id=!m.active?"rest":range>.9?"calm":warySpecies.has(m.species)?"wary":m.species==="giant"||predatorSpecies.has(m.species)?"alert":m.category==="domestic"?"curious":"calm";
 return {id,label:reactionLabels[id]};
}
export function regionalPopulation(now){
 const entries=wildlifeEntries(now);
 return Object.keys(regions).map(region=>{
  const members=entries.filter(w=>w.region===region),counts={},activities={};
  for(const w of members){counts[w.species]=(counts[w.species]||0)+1;activities[w.activity]=(activities[w.activity]||0)+1;}
  return {region,name:regions[region].name,total:members.length,active:members.filter(w=>w.active).length,migratory:members.filter(w=>w.migration).length,sheltered:members.filter(w=>w.activity==="shelter").length,species:counts,activities};
 });
}
export function nearbyWildlife(hero,now,radius=OBSERVE_RADIUS*(1+perkBonus(hero,"observe","sneak"))){
 if(!hero||hero.interior)return [];
 const p=worldPosition(hero,now);
 const margin=Math.hypot(HABITAT_MARGIN*mapAspect,HABITAT_MARGIN);
 return wildlifeEntries(now,h=>distance(h,p)<=radius+margin).map(w=>({...w,distance:distance(p,w.position)})).filter(w=>w.distance<=radius).map(w=>({...w,reaction:reactionAtRange(w,w.distance)})).sort((a,b)=>a.distance-b.distance||a.id.localeCompare(b.id));
}
export function wildlifeEncounter(hero,now,nearby=null){
 if(!hero?.journey||hero.interior||hero.journey.end<=now)return null;
 return (nearby??nearbyWildlife(hero,now))[0]||null;
}
export function localWildlifeRegion(hero,now){return hero?regionFor(worldPosition(hero,now)):"whiterun";}
