import {eventById,eventStatus,recentEventTasks} from "../../public/world-events.js";
import {currentLocation} from "../../public/world.js";
import {availableCount} from "../../public/settlements.js";
import {check,log} from "./core.js";
export function eventAction(h,a,now){
 if(!["event-accept","event-deliver"].includes(a.type))return null;
 const e=eventById(a.event,now);check(e,"Событие завершилось или не найдено.",409);
 check(!h.journey&&currentLocation(h)?.id===e.place,"Сначала прибудь в поселение.",409);
 const status=eventStatus(h,e);
 if(a.type==="event-accept"){
  check(status==="available","Поручение уже принято или выполнено.",409);
  check(recentEventTasks(h,now).filter(t=>t.status==="active").length<8,"Сначала заверши принятые поручения.",409);
 }else{
  check(status==="active","Нет активного поручения.",409);
  check(availableCount(h,e.item)>=e.quantity,"Не хватает свободных припасов.",409);
  h.inventory[e.item]-=e.quantity;h.gold+=e.gold;h.xp+=e.xp;
 }
 // Only expired entries may be removed; a completed active event cannot be accepted again.
 h.eventTasks=Object.fromEntries(Object.entries(h.eventTasks||{}).filter(([,t])=>t.end>now));
 h.eventTasks[e.id]={id:e.id,place:e.place,title:e.title,end:e.end,status:a.type==="event-accept"?"active":"done"};
 log(h,now,(a.type==="event-accept"?"Принято поручение: ":"Выполнено поручение: ")+e.title);
 return h;
}
