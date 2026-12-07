import {localProfile,localRecordText} from "../../public/location-development.js";
import {buildingById,canEnter,DOOR_RADIUS,entryPoint,interiorRoom,interiorPosition,interiorMoving,interiorPath,validInteriorPoint,objectsFor,objectNear,objectApproach,INDOOR_SPEED,interiorDistance} from "../../public/interiors.js";
import {distance,basePosition,pointOf} from "../../public/world.js";
import {shopHours} from "../../public/economy.js";
import {npcById} from "../../public/npcs.js";
import {npcMotion} from "../../public/npc-movement.js";
import {routeLength} from "../../public/route-geometry.js";
import {check,log} from "./core.js";
// Persist a completed move as a stationary position instead of carrying the old path forever.
export function settleInterior(h,now){
  const s=h.interior;
  if(!s?.move||s.move.end>now)return false;
  h.interior={...s,position:interiorPosition(h,now),move:null};
  return true;
}
export function interiorAction(h,a,now){
 if(a.type==="interior-enter"){
  const b=buildingById(a.building);check(canEnter(h,b),"Сначала прибудь к доступному зданию.",409);
  check(distance(basePosition(h),b.door)<=DOOR_RADIUS,"Подойди к двери.",409);
  if(b.kind==="shop"||b.kind==="inn")check(shopHours({id:b.kind==="shop"?"local":"inn"},now).available,"Дверь закрыта.",409);
  h.interior={building:b.id,position:entryPoint(),move:null,seated:null};h.position=pointOf(b.door);log(h,now,"Вход: "+b.name);return h;
 }
 if(a.type==="site-record"){
  const b=interiorRoom(h),p=b?.local&&localProfile(b.place),o=b&&objectsFor(b).find(o=>o.id==="local-record");
  check(p&&o&&objectNear(h,o,now),"Подойди к местной записи.",409);
  h.localRecords||={};
  if(!Object.hasOwn(h.localRecords,p.id)){h.localRecords[p.id]=now;h.xp+=4;log(h,now,"Прочитано: "+p.record+" · "+p.place.name);}
  return h;
 }
 if(!["interior-walk","interior-approach","interior-npc","interior-use","interior-exit","interior-stop"].includes(a.type))return null;
 const b=interiorRoom(h);check(b,"Ты не в здании.",409);
 const from=interiorPosition(h,now);
 if(a.type==="interior-stop"){check(interiorMoving(h,now),"Герой уже остановился.",409);h.interior={...h.interior,position:from,move:null,seated:null};return h;}
 if(a.type==="interior-exit"){check(b.kind!=="dungeon"||b.floor===0,"Вернись на первый уровень.",409);const o=objectsFor(b).find(o=>o.id==="exit");check(objectNear(h,o,now),"Подойди к выходу.",409);h.interior=null;h.position=pointOf(b.door);log(h,now,"Выход: "+b.name);return h;}
 if(a.type==="interior-use"){
  const o=objectsFor(b).find(o=>o.id===a.object);check(o&&objectNear(h,o,now),"Подойди к предмету.",409);
  check(["sit","inspect"].includes(o.action),"У этого предмета есть отдельное действие.",409);
  h.interior={...h.interior,position:from,move:null,seated:o.action==="sit"?o.id:null};return h;
 }
 let to=a.point;
 if(a.type==="interior-approach"){const o=objectsFor(b).find(o=>o.id===a.object);check(o,"Предмет не найден.");to=objectApproach(b,o,from);}
 if(a.type==="interior-npc"){const n=npcById(a.npc),m=n&&npcMotion(n,now);check(m?.interior?.building===b.id&&m.available,"Житель уже ушёл.",409);to=m.interior.position;}
 check(validInteriorPoint(b,to),"Выбери свободное место на полу.",409);
 const path=interiorPath(b,from,to);check(path,"Путь перекрыт мебелью.",409);
 h.interior={building:b.id,position:from,seated:null,move:{path,start:now,end:now+Math.max(300,Math.ceil(routeLength(path)/INDOOR_SPEED*1000))}};return h;
}
