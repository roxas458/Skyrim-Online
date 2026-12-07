import {distance,worldPosition} from "./world.js";
import {interiorRoom,interiorPosition,interiorMoving,interiorDistance} from "./interiors.js";
export const PARTY_LIMIT=4,FRIEND_LIMIT=40,INVITE_MS=120000,TRADE_MS=120000;
export const READY_MS=60000;
export const expeditionReward=Object.freeze({gold:45,xp:24});
export const expeditionRewardKey=id=>"expedition:"+id;
export const expeditionComplete=(quest,floors)=>!!quest&&quest.mode==="expedition"&&floors.every(room=>(quest.floors?.[room.id]||[]).length>=2);
export const expeditionMemberComplete=(quest,floors,id)=>expeditionComplete(quest,floors)&&floors.every(room=>quest.floors[room.id].includes(id));
export const partyPhrases=Object.freeze(["Собираемся вместе.","Я уже у входа.","Готов к исследованию.","Нужна небольшая пауза.","Печать открыта!","Сокровища найдены.","Встретимся у выхода.","Спасибо за помощь!","Иду к точке сбора.","Готов продолжать.","Подожди меня у следующего уровня.","Все вернулись?"]);
export function privateRoom(h){return ["home","jail"].includes(interiorRoom(h)?.kind);}
export function canExchange(a,b,now){
 if(!a||!b||a.journey||b.journey||a.combat?.status==="active"||b.combat?.status==="active"||a.justice?.sentence||b.justice?.sentence||privateRoom(a)||privateRoom(b))return false;
 if((a.interior?.building||null)!==(b.interior?.building||null))return false;
 if(a.interior)return !interiorMoving(a,now)&&!interiorMoving(b,now)&&interiorDistance(interiorPosition(a,now),interiorPosition(b,now))<=20;
 return distance(worldPosition(a,now),worldPosition(b,now))<=.75;
}
