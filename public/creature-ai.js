// Shared, bounded, deterministic ecological paths. Resource points are schematic
// atlas anchors, not a reconstruction of terrain, vegetation or water meshes.
import {WORLD_DAY,WORLD_HOUR,calendarAt} from "./world-calendar.js";
import {routineClock,predatorSpecies,groupSpecies} from "./wildlife-behaviour.js";
import {regionalClimate} from "./regional-weather.js";
import {mapAspect,distance} from "./world.js";
import {nameHash} from "./data/tamriel-names.js";
export const CREATURE_EPOCH=Date.UTC(2026,11,8);
export const CREATURE_PERIOD=2*WORLD_HOUR;
const migratory=new Set(["deer","elk","mammoth","goat"]);
const resourceNames={forage:"Кормовое угодье",water:"Условное место водопоя",shelter:"Укрытие",range:"Территория обитания",pasture:"Пастбище",shore:"Прибрежное угодье",air:"Воздушный маршрут"};
const clamp=n=>Math.min(96,Math.max(4,n));
const unit=s=>nameHash(s)/4294967296;
const polar=(p,angle,r)=>({x:clamp(p.x+Math.cos(angle)*r/mapAspect),y:clamp(p.y+Math.sin(angle)*r)});
const lerp=(a,b,f)=>({x:a.x+(b.x-a.x)*f,y:a.y+(b.y-a.y)*f});
const windows={day:[[6,19]],night:[[0,6],[19,24]],twilight:[[0,9],[16,24]]};
export function activeTime(cycle,clock){
 const ranges=windows[cycle]||windows.day,total=ranges.reduce((n,[a,b])=>n+b-a,0)*WORLD_HOUR;
 const d=Math.floor(clock/total);let rem=clock-d*total;
 for(const [a,b] of ranges){const len=(b-a)*WORLD_HOUR;if(rem<len)return d*WORLD_DAY+a*WORLD_HOUR+rem;rem-=len;}
 return (d+1)*WORLD_DAY+ranges[0][0]*WORLD_HOUR;
}
const goals=new Map(),MAX=2048;
function goalFor(h,key,s,category,group,slot,originClock){
 const id=key+":"+slot;let goal=goals.get(id);if(goal)return goal;
 const t=activeTime(s.cycle,originClock+slot*CREATURE_PERIOD),weather=regionalClimate(t,h.region),season=calendarAt(t).seasonId;
 const herd=h.kind==="herd"&&category==="herd",roaming=category==="wild"&&!["spriggan","icewraith","skeever","frostspider","mudcrab","horker","cavebear"].includes(s.id)&&h.kind!=="shore"&&h.kind!=="farm";
 const migration=(herd||roaming&&migratory.has(s.id));
 const shift=migration?({winter:.85,spring:.35,summer:-.85,autumn:-.35})[season]:0;
 // Positive y is south. Both the seasonal center and resource nodes stay in
 // the same local habitat; the interpolated route bridges seasonal changes.
 const center={x:h.x,y:clamp(h.y+shift)},roll=nameHash(id)%6;
 const bad=weather.weather==="Северный ветер"||weather.weather==="Дождь"||weather.temperature<=-12;
 let type=category==="aquatic"?"shore":category==="air"?"air":category==="domestic"||h.kind==="farm"?"pasture":h.kind==="shore"?"shore":bad?"shelter":roll===0?"water":roll<=3?"forage":"range";
 const radius=type==="shelter"?.20:type==="water"?.55:type==="forage"?.80:type==="pasture"?.25:type==="shore"?.35:type==="air"?1.1:roaming||herd?1.15:.65;
 const direction=unit(h.id+":"+type+(type==="range"||type==="air"?":"+slot:""))*Math.PI*2;
 const formation=group?0:unit(key+":offset")*.15;
 const position=polar(center,direction,radius+formation);
 goal={type,position,season,migration,shift,weather:weather.weather,reason:bad&&type==="shelter"?"Непогода и низкая температура":type==="water"?"Потребность в воде":type==="forage"?"Поиск пищи":type==="pasture"?"Домашнее угодье":type==="shore"?"Прибрежная среда":type==="air"?"Дневной полёт":"Обход территории"};
 goals.set(id,goal);if(goals.size>MAX)goals.delete(goals.keys().next().value);return goal;
}
export function creatureRoute(w,h,s,category,group,now,legacy){
 const clock=routineClock(s.cycle,now),originClock=routineClock(s.cycle,CREATURE_EPOCH).clock,elapsed=Math.max(0,clock.clock-originClock),slot=Math.floor(elapsed/CREATURE_PERIOD),fraction=(elapsed%CREATURE_PERIOD)/CREATURE_PERIOD;
 // A shared group key gives every member the same route, resource and season.
 const key=group||w.id,g=goalFor(h,key,s,category,group,slot,originClock);
 const previous=slot?goalFor(h,key,s,category,group,slot-1,originClock):null;
 const angle=unit(w.id+":formation")*Math.PI*2,spread=group?((category==="domestic"||category==="aquatic")?.07:.12+unit(w.id+":spacing")*.17):0;
 const target=polar(g.position,angle,spread),from=previous?polar(previous.position,angle,spread):legacy;
 const progress=Math.min(1,fraction/.7),position=lerp(from,target,progress),moving=clock.active&&progress<1&&distance(from,target)>.00001;
 const activity=!clock.active?"rest":g.type==="shelter"?"shelter":g.type==="water"?(moving?"seek-water":"water"):g.type==="forage"?(moving?"seek-food":predatorSpecies.has(s.id)?"feed":"graze"):g.type==="pasture"?"home":g.type==="shore"?(category==="aquatic"?"swim":"roam"):g.type==="air"?"fly":h.kind==="herd"&&category==="herd"?(s.id==="giant"?"herd":"graze"):group&&groupSpecies.has(s.id)?"pack":"roam";
 return {position,activity,active:clock.active,moving,goal:{id:g.type,label:resourceNames[g.type],position:target,reason:g.reason},season:g.season,migration:g.migration?{season:g.season,shift:g.shift}:null,weather:g.weather};
}
