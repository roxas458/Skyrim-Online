import {distance,worldPosition} from "./world.js";
import {interiorRoom,interiorPosition,interiorMoving,interiorDistance} from "./interiors.js";
export const PARTY_LIMIT=4,FRIEND_LIMIT=40,INVITE_MS=120000,TRADE_MS=120000;
export const partyPhrases=Object.freeze(["Собираемся вместе.","Я уже у входа.","Готов к исследованию.","Нужна небольшая пауза.","Печать открыта!","Сокровища найдены.","Встретимся у выхода.","Спасибо за помощь!"]);
export function privateRoom(h){return ["home","jail"].includes(interiorRoom(h)?.kind);}
export function canExchange(a,b,now){
 if(!a||!b||a.journey||b.journey||a.combat?.status==="active"||b.combat?.status==="active"||a.justice?.sentence||b.justice?.sentence||privateRoom(a)||privateRoom(b))return false;
 if((a.interior?.building||null)!==(b.interior?.building||null))return false;
 if(a.interior)return !interiorMoving(a,now)&&!interiorMoving(b,now)&&interiorDistance(interiorPosition(a,now),interiorPosition(b,now))<=20;
 return distance(worldPosition(a,now),worldPosition(b,now))<=.75;
}
