import {localRooms,localProfile} from "./location-development.js";
import {guildHalls} from "./data/guild-halls.js";
import {jailRoom} from "./data/jails.js";
import {dungeonRoomById} from "./data/dungeons.js";
import {cities,city,location,distance,basePosition,currentLocation,mapAspect} from "./world.js";
import {inns,homes} from "./settlements.js";
import {courts,merchants} from "./lore.js";
import {routeSample,routeLength,journeyFraction} from "./route-geometry.js";
export const INTERIOR_EPOCH=Date.UTC(2026,11,3),DOOR_RADIUS=.18,OBJECT_RADIUS=13,INDOOR_SPEED=18;
const obj=(id,name,type,x,y,w,h,action,extra={})=>({id,name,type,x,y,w,h,action,...extra});
const door=obj("exit","Дверь на улицу","door",50,95,12,5,"exit");
const layouts={
 inn:[door,obj("counter","Стойка трактирщика","counter",20,20,24,10,"inn"),obj("hearth","Очаг","hearth",80,20,16,12,"inspect"),obj("table","Общий стол","table",50,45,20,14,"sit"),obj("bed","Гостевая кровать","bed",80,70,12,22,"rest-inn"),obj("shelf","Полка с книгами","shelf",15,65,10,20,"bookshelf")],
 shop:[door,obj("counter","Прилавок","counter",50,20,36,10,"shop-local"),obj("shelf","Книжная полка","shelf",15,45,10,40,"bookshelf"),obj("crate","Ящики с товаром","crate",85,45,12,24,"inspect"),obj("bench","Верстак","table",50,60,22,12,"crafting:workbench"),obj("forge","Кузница","hearth",18,76,12,10,"crafting:forge"),obj("grindstone","Точильный камень","bench",83,76,12,10,"crafting:grindstone"),obj("alchemy","Алхимическая лаборатория","table",18,13,12,10,"crafting:alchemy"),obj("enchanting","Пентаграмма душ","table",83,13,12,10,"crafting:enchanting")],
 court:[door,obj("throne","Трон ярла","throne",50,15,16,12,"court"),obj("desk","Стол управителя","table",20,35,18,14,"development"),obj("table","Советный стол","table",80,35,18,20,"inspect"),obj("bench","Скамья","bench",20,72,22,8,"sit"),obj("shelf","Архив двора","shelf",85,72,12,20,"bookshelf")],
 home:[door,obj("bed","Кровать","bed",20,25,14,24,"rest-home"),obj("chest","Личный сундук","chest",80,25,16,12,"housing"),obj("table","Стол","table",50,50,20,14,"sit"),obj("hearth","Домашний очаг","hearth",20,72,14,12,"inspect"),obj("work","Обустройство дома","shelf",80,72,14,20,"housing"),obj("library","Личная библиотека","shelf",50,15,18,10,"house-library"),obj("display","Витрина коллекции","table",50,70,18,8,"house-display")],
 hall:[door,obj("table","Общий стол","table",50,35,24,14,"sit"),obj("hearth","Очаг","hearth",20,22,14,12,"inspect"),obj("bench","Скамья","bench",80,55,18,8,"sit"),obj("shelf","Хозяйственные запасы","shelf",20,70,12,20,"development")]
};
const villages=["riverwood","rorikstead","ivarstead","dragonbridge","karthwasten","shorsstone","darkwater","kynesgrove","stonehills"];
const rows=[...cities.flatMap(c=>[["inn",inns[c.id][0]],["shop",merchants[c.id].shop],["court",courts[c.id].palace],...(homes[c.id]?[["home",homes[c.id].name]]:[])].map(([kind,name],i)=>({id:c.id+"-"+kind,place:c.id,kind,name,door:{x:c.x+Math.cos(i*Math.PI/2+.5)*.48/mapAspect,y:c.y+Math.sin(i*Math.PI/2+.5)*.48}}))),...villages.map(id=>({id:id+"-hall",place:id,kind:"hall",name:"Общий дом",door:{x:location(id).x+.35/mapAspect,y:location(id).y+.15}}))];
// Rooms are original 2D layouts. Their doorway is the exact existing atlas anchor.
function localRoom(p){
 const occupied=!!p.roles,v=p.variant,flip=x=>v===1?100-x:x,record=obj("local-record",p.record,"tablet",flip(82),20,12,12,"site-record");
 const objects=occupied?[door,record,obj("table","Рабочий стол","table",50,42+v*5,22,12,"sit"),obj("hearth","Очаг","hearth",flip(20),20,14,12,"inspect"),obj("shelf","Книжная полка","shelf",flip(18),65,10,20,"bookshelf"),obj("crate","Хозяйственные запасы","crate",flip(82),65,12,16,"inspect"),...(p.localMarket?[obj("local-counter","Прилавок местного торговца","counter",50,15,20,8,"site-market")]:[])]:
 [door,record,obj("pillar","Каменная опора","pillar",flip(32),35+v*6,12,12,"inspect"),obj("bench","Место для отдыха","bench",flip(74),65,18,8,"sit"),obj("shelf","Путевые записи","shelf",flip(18),20,10,14,"bookshelf")];
 return {id:p.id+(occupied?"-hall":"-site-room"),place:p.id,kind:occupied?"hall":"site-room",name:p.room+" · "+p.place.name,door:{x:p.place.x,y:p.place.y},theme:p.place.type,local:true,objects};
}
export const buildings=Object.freeze([...rows,...guildHalls,...localRooms.map(localRoom)]);
export const buildingById=id=>buildings.find(b=>b.id===id)||dungeonRoomById(id)||jailRoom(id);
export const buildingsAt=place=>buildings.filter(b=>b.place===place);
export const objectsFor=b=>b?.objects||layouts[b?.kind]||[];
export const interiorDistance=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
export const entryPoint=()=>({x:50,y:85});
export function interiorRoom(hero){return buildingById(hero?.interior?.building);}
export function canEnter(hero,b){return !!hero&&!!b&&!["dungeon","jail"].includes(b.kind)&&!hero.interior&&!hero.journey&&currentLocation(hero)?.id===b.place&&(b.kind!=="home"||!!hero.properties?.[b.place]);}
export function interiorPosition(hero,now){const s=hero?.interior;if(!s)return null;return s.move?routeSample(s.move.path,journeyFraction(s.move,now)).position:{...s.position};}
export function interiorMoving(hero,now){return !!hero?.interior?.move&&hero.interior.move.end>now;}
export function validInteriorPoint(b,p){return !!p&&Number.isFinite(p.x)&&Number.isFinite(p.y)&&p.x>=5&&p.x<=95&&p.y>=5&&p.y<=90&&!objectsFor(b).some(o=>o.id!=="exit"&&Math.abs(p.x-o.x)<o.w/2+2&&Math.abs(p.y-o.y)<o.h/2+2);}
const snap=p=>({x:Math.round(p.x/5)*5,y:Math.round(p.y/5)*5});
export function interiorPath(b,from,to){
 if(!validInteriorPoint(b,from)||!validInteriorPoint(b,to))return null;
 const a=snap(from),z=snap(to);if(!validInteriorPoint(b,a)||!validInteriorPoint(b,z))return null;
 const key=p=>p.x+","+p.y,queue=[a],seen=new Map([[key(a),null]]);
 for(let i=0;i<queue.length;i++){const p=queue[i];if(key(p)===key(z)){const path=[];let cur=p;while(cur){path.unshift(cur);cur=seen.get(key(cur));}return [from,...path,to];}
 for(const [dx,dy] of [[5,0],[-5,0],[0,5],[0,-5]]){const n={x:p.x+dx,y:p.y+dy};if(!seen.has(key(n))&&validInteriorPoint(b,n)){seen.set(key(n),p);queue.push(n);}}}
 return null;
}
export function objectNear(hero,o,now){const p=interiorPosition(hero,now);return !!p&&!interiorMoving(hero,now)&&Math.abs(p.x-o.x)<=o.w/2+OBJECT_RADIUS&&Math.abs(p.y-o.y)<=o.h/2+OBJECT_RADIUS;}
export function objectApproach(b,o,from){const points=[];for(let x=5;x<=95;x+=5)for(let y=5;y<=90;y+=5){const p={x,y};if(validInteriorPoint(b,p)&&Math.abs(x-o.x)<=o.w/2+8&&Math.abs(y-o.y)<=o.h/2+8)points.push(p);}return points.sort((a,c)=>interiorDistance(a,from)-interiorDistance(c,from))[0]||null;}
// Cache static room geometry by room and preferred slot.
const npcRoomCandidates=new WeakMap();
function roomCandidates(b,preferred){
 let slots=npcRoomCandidates.get(b);if(!slots){slots=new Map();npcRoomCandidates.set(b,slots);}
 const key=preferred.x+","+preferred.y;if(slots.has(key))return slots.get(key);
 const points=[];for(let x=10;x<=90;x+=5)for(let y=10;y<=85;y+=5){const pt={x,y};if(validInteriorPoint(b,pt)&&interiorDistance(pt,preferred)<=20)points.push(pt);}
 slots.set(key,points);return points;
}
const gatheringSeats=new WeakMap();
function publicSeats(b){
 if(gatheringSeats.has(b))return gatheringSeats.get(b);
 const table=objectsFor(b).find(o=>o.id==="table"),center=table||{x:50,y:45},chosen=[];
 const points=[];
 for(let x=10;x<=90;x+=5)for(let y=10;y<=85;y+=5){const p={x,y};if(validInteriorPoint(b,p)&&interiorDistance(p,center)<=30)points.push(p);}
 points.sort((a,b)=>interiorDistance(a,center)-interiorDistance(b,center)||a.y-b.y||a.x-b.x);
 for(const p of points){if(chosen.every(q=>interiorDistance(p,q)>=8)&&interiorPath(b,entryPoint(),p))chosen.push(p);if(chosen.length>=4)break;}
 gatheringSeats.set(b,chosen);return chosen;
}
export function roomNPC(npc,motion,now,working){
 if(now<INTERIOR_EPOCH||motion.travelling||motion.moving||!motion.available||!motion.place)return null;
 const place=motion.place;let kind=null;
 if(motion.civic){
  if(!motion.civic.building)return null;
  const b=buildingById(motion.civic.building);if(!b||b.place!==place)return null;
  const seats=publicSeats(b),p=seats[motion.civic.seat]||entryPoint();
  return {building:b.id,position:{...p},name:b.name};
 }
 if(motion.faction){
  const b=buildingById(motion.faction.building);if(!b||b.place!==place)return null;
  const meeting=["meal","meeting","study","shelter"].includes(motion.faction.id);
  const slots=meeting?[{x:36,y:44},{x:64,y:44},{x:36,y:66},{x:64,y:66}]:[{x:32,y:25},{x:25,y:42},{x:65,y:70},{x:73,y:40}];
  const preferred=slots[npc.guildSeat],p=validInteriorPoint(b,preferred)&&interiorPath(b,entryPoint(),preferred)?preferred:roomCandidates(b,preferred)[0]||entryPoint();
  return {building:b.id,position:{...p},name:b.name};
 }
 if(working&&npc.role==="commander"){
  const b=buildingById("guild-"+npc.warSide);if(!b||b.place!==place)return null;
  const preferred=npc.commander==="tullius"?{x:30,y:25}:{x:70,y:25};
  const p=validInteriorPoint(b,preferred)?preferred:entryPoint();return {building:b.id,position:{...p},name:b.name};
 }
 if(npc.localResident&&working&&["worker","baker","tailor","carpenter","scribe","smith","inn"].includes(npc.role))kind="hall";
 else if(working&&["jarl","steward","guard","mage","thane"].includes(npc.role))kind="court";
 else if(working&&npc.role==="merchant")kind=city(place)?"shop":"hall";
 else if(working&&npc.role==="inn")kind=city(place)?"inn":"hall";
 else if(!working&&motion.routine?.venue==="public")kind=city(place)?"inn":"hall";
 else if(motion.guest&&!npc.migration||(!working&&Math.floor(now/60000)%24>=19&&Math.floor(now/60000)%24<22))kind=city(place)?"inn":"hall";
 else if(working&&!city(place)&&["worker","baker","tailor","carpenter","scribe"].includes(npc.role))kind="hall";
 const b=buildingById(place+"-"+kind);if(!b)return null;
 const slots=kind==="court"?[{x:50,y:25},{x:35,y:35},{x:65,y:30},{x:50,y:55},{x:65,y:70}]:kind==="shop"?[{x:50,y:30},{x:30,y:40},{x:70,y:40}]:[{x:20,y:35},{x:35,y:60},{x:65,y:60},{x:65,y:30},{x:50,y:75},{x:35,y:80}];
 const hash=[...npc.id].reduce((n,c)=>(Math.imul(n,31)+c.charCodeAt(0))>>>0,0),index=!npc.generated&&["jarl","merchant","inn"].includes(npc.role)?0:!npc.generated&&npc.role==="steward"?1:hash%slots.length;
 const preferred=slots[index];let p=preferred;
 if(npc.generated||motion.guest){const candidates=roomCandidates(b,preferred);if(candidates.length)p=candidates[hash%candidates.length];}
 if(!validInteriorPoint(b,p))p=entryPoint();return {building:b.id,position:{...p},name:b.name};
}
export function sameRoom(hero,motion){return (hero?.interior?.building||null)===(motion.interior?.building||null);}
export function interiorAccess(hero,type,a,now){
 const b=interiorRoom(hero);if(!b)return true;
 const objects=objectsFor(b),near=action=>objects.some(o=>o.action===action&&objectNear(hero,o,now));
 if(["walk","travel","road-waypoint","carriage","sprint","stop","approach-npc","gather","site-work","site-survey","guardian","camp-rest"].includes(type))return false;
 if(["buy","sell","merchant-invest"].includes(type)){const shop=type==="merchant-invest"?a.shop:a.shop||"market";return b.kind==="shop"&&shop==="local"&&near("shop-local")||b.kind==="inn"&&shop==="inn"&&near("inn");}
 if(type==="craft")return b.kind==="shop"&&objects.some(o=>o.id==="bench"&&objectNear(hero,o,now));
 if(type==="rest")return a.home?b.kind==="home"&&near("rest-home"):b.kind==="inn"&&near("rest-inn");
 if(["deposit","withdraw","house-furnish"].includes(type))return b.kind==="home"&&near("housing");
 if(["thane","house-buy","contract","train","settlement-project","settlement-donate"].includes(type))return b.kind==="court"&&(near("court")||near("development"))||b.kind==="hall"&&["settlement-project","settlement-donate"].includes(type)&&near("development");
 return true;
}
