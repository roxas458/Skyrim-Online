// Shared fictional sky activity, separate from the existing 108 terrestrial creatures.
// Anonymous dragons: no named character or quest outcome is asserted.
import {city,location,distance,validPoint,worldPosition} from "./world.js";
import {WORLD_DAY,WORLD_HOUR} from "./world-calendar.js";
export const DRAGON_EPOCH=Math.floor(Date.UTC(2026,11,7)/WORLD_DAY)*WORLD_DAY;
export const DRAGON_SIGHT_RADIUS=4.5;
export const dragons=Object.freeze([
 {id:"dragon-south",name:"Дракон",regions:Object.freeze(["falkreath","whiterun","riften"]),hour:8},
 {id:"dragon-north",name:"Дракон",regions:Object.freeze(["dawnstar","winterhold","windhelm"]),hour:13},
 {id:"dragon-west",name:"Дракон",regions:Object.freeze(["markarth","morthal","solitude"]),hour:17}
].map(Object.freeze));
const mod=(n,m)=>((n%m)+m)%m;
const clamp=n=>Math.min(96,Math.max(4,n));
export function dragonFlight(dragon,day){
 if(!dragon||!Number.isInteger(day)||day<0)return null;
 const hold=dragon.regions[mod(day,dragon.regions.length)],center=city(hold);
 const start=DRAGON_EPOCH+day*WORLD_DAY+dragon.hour*WORLD_HOUR,end=start+4*WORLD_HOUR;
 return {id:dragon.id+"~"+day,dragon:dragon.id,hold,start,end,center:{x:center.x,y:center.y}};
}
export function dragonMotion(dragon,now){
 if(!Number.isFinite(now)||now<DRAGON_EPOCH)return null;
 const day=Math.floor((now-DRAGON_EPOCH)/WORLD_DAY),flight=dragonFlight(dragon,day);
 if(now<flight.start||now>=flight.end)return null;
 const progress=(now-flight.start)/(flight.end-flight.start),angle=progress*Math.PI*2;
 const position={x:clamp(flight.center.x+2.6*Math.cos(angle)),y:clamp(flight.center.y+1.6*Math.sin(angle))};
 return {...flight,name:dragon.name,position,heading:Math.atan2(1.6*Math.cos(angle),-2.6*Math.sin(angle))*180/Math.PI,behavior:"В полёте"};
}
export function activeDragons(now){return dragons.map(d=>dragonMotion(d,now)).filter(Boolean);}
export function nearbyDragons(hero,now){
 if(!hero||hero.interior)return [];
 const p=worldPosition(hero,now);if(!validPoint(p))return [];
 return activeDragons(now).map(d=>({...d,distance:distance(p,d.position)})).filter(d=>d.distance<=DRAGON_SIGHT_RADIUS).sort((a,b)=>a.distance-b.distance||a.id.localeCompare(b.id));
}
export function regionalDragonNews(place,now){
 const p=location(place);if(!p||!Number.isFinite(now)||now<DRAGON_EPOCH)return [];
 const hold=city(place)?place:p.hold,day=Math.floor((now-DRAGON_EPOCH)/WORLD_DAY);
 return [day,day-1].flatMap(n=>dragons.map(d=>dragonFlight(d,n)).filter(Boolean)).filter(f=>f.hold===hold&&f.start<=now&&now-f.end<WORLD_DAY).map(f=>({...f,active:now<f.end,title:now<f.end?"Дракон замечен в небе":"Недавние вести о драконе",text:now<f.end?"В окрестностях владения видели дракона. Жители обсуждают необычное появление.":"Путники пересказывают недавнее наблюдение. Сейчас дракона в небе не видно."})).sort((a,b)=>b.start-a.start);
}
export function dragonNewsAt(now){return dragons.flatMap(d=>d.regions).flatMap(h=>regionalDragonNews(h,now));}
export function dragonResidentLine(npc,place,now){
 const e=regionalDragonNews(place,now)[0];if(!e)return null;
 if(!e.active)return "Недавно путники видели дракона над владением. Сейчас мы ждём новых вестей.";
 if(["guard","jarl","steward","commander"].includes(npc.role))return "Поступили вести о драконе над владением. Мы выслушиваем свидетельства жителей.";
 if(["mage","scribe"].includes(npc.role))return "Драконы снова появляются в небе. Хотелось бы сопоставить наблюдения с древними записями.";
 return "В окрестностях видели дракона! У очага только и говорят об этом.";
}
export function dragonJournal(hero){
 return Object.entries(hero?.dragonJournal||{}).filter(([id,r])=>dragons.some(d=>d.id===id)&&r&&Number.isFinite(r.last)&&Number.isSafeInteger(r.count)&&r.count>0&&city(r.hold)).map(([id,r])=>({id,...r})).sort((a,b)=>b.last-a.last);
}
