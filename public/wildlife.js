import {perkBonus} from "./data/perks.js";
import {species,habitats} from "./data/wildlife.js";
import {distance,worldPosition,nearbyLocation,validPoint} from "./world.js";
import {calendarAt,WORLD_HOUR} from "./world-calendar.js";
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
export const wildlifeById=id=>wildlife.find(w=>w.id===id);
function waypoint(h,id,slot,season){
 const angle=unit(id+":angle:"+slot)*Math.PI*2;
 const radius=(.25+unit(id+":radius:"+slot)*.9)*(season==="winter"?.7:1);
 return {x:clamp(h.x+Math.cos(angle)*radius),y:clamp(h.y+Math.sin(angle)*radius)};
}
export function wildlifeMotion(w,now){
 const h=habitatById(w.habitat),s=speciesById(w.species),date=calendarAt(now);
 const hour=date.hour,active=s.cycle==="day"?hour>=6&&hour<19:s.cycle==="night"?hour<6||hour>=19:hour<9||hour>=16;
 const period=4*WORLD_HOUR,slot=Math.floor(now/period),fraction=mod(now,period)/period;
 const category=wildlifeCategory(w.species),group=h.kind==="herd"&&category==="herd";
 const groupId=group?h.id+":herd":w.id;
 const a=waypoint(h,groupId,slot,date.seasonId),b=waypoint(h,groupId,slot+1,date.seasonId);
 // Keep continuity across schedule boundaries; activity label does not teleport an entity.
 let position={x:a.x+(b.x-a.x)*fraction,y:a.y+(b.y-a.y)*fraction};
 if(group){
  const angle=unit(w.id+":formation")*Math.PI*2,r=.12+unit(w.id+":spacing")*.28;
  position={x:position.x+Math.cos(angle)*r,y:position.y+Math.sin(angle)*r};
 }
 if(category==="domestic"||category==="aquatic"){const scale=category==="domestic"?.3:.5;position={x:h.x+(position.x-h.x)*scale,y:h.y+(position.y-h.y)*scale};}
 if(category!=="domestic"&&category!=="aquatic"&&nearbyLocation(position))position={x:position.x+.85,y:position.y+.85};
 if(!validPoint(position))position={x:h.x,y:h.y};
 const behavior=!active?"Отдыхает":w.species==="giant"?"Присматривает за стадом":w.species==="mammoth"?"Пасётся рядом со стадом":category==="domestic"?"Держится у хозяйства":category==="aquatic"?"Движется в воде":category==="air"?"Парит над местностью":s.kind==="creature"?"Бродит":s.temperament==="Стадный"?"Перемещается по угодьям":s.temperament.startsWith("Осторож")?"Осматривает окрестности":"Ищет пищу";
 return {...w,name:s.name,kind:s.kind,category,group:group?h.id:null,position,behavior,active};
}
export function wildlifeEntries(now){return wildlife.map(w=>wildlifeMotion(w,now));}
export function regionalPopulation(now){
 return Object.keys(regions).map(region=>{
  const members=wildlife.filter(w=>w.region===region),counts={};
  for(const w of members)counts[w.species]=(counts[w.species]||0)+1;
  return {region,name:regions[region].name,total:members.length,active:members.filter(w=>wildlifeMotion(w,now).active).length,species:counts};
 });
}
export function nearbyWildlife(hero,now,radius=OBSERVE_RADIUS*(1+perkBonus(hero,"observe","sneak"))){
 if(!hero||hero.interior)return [];
 const p=worldPosition(hero,now);
 return wildlifeEntries(now).map(w=>({...w,distance:distance(p,w.position)})).filter(w=>w.distance<=radius).sort((a,b)=>a.distance-b.distance||a.id.localeCompare(b.id));
}
export function wildlifeEncounter(hero,now){
 if(!hero?.journey||hero.interior||hero.journey.end<=now)return null;
 return nearbyWildlife(hero,now)[0]||null;
}
export function localWildlifeRegion(hero,now){return hero?regionFor(worldPosition(hero,now)):"whiterun";}
