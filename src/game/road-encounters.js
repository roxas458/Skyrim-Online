import {encounterById,nearRoadEncounter,encounterRecord,recentEncounters} from "../../public/road-encounters.js";
import {check,log} from "./core.js";
export function rememberEncounter(h,e,now,status){
 // Keep all current-window records even when trimming history.
 const previous=Object.values(h.roadEncounterLog||{}).filter(r=>r.id!==e.id).sort((a,b)=>b.time-a.time);
 const live=previous.filter(r=>r.end>now),expired=previous.filter(r=>r.end<=now).slice(0,Math.max(0,40-live.length));
 const old=[...live,...expired];
 h.roadEncounterLog=Object.fromEntries([{id:e.id,title:e.title,type:e.type,region:e.region,time:now,end:e.end,status},...old].map(r=>[r.id,r]));
}
export function roadEncounterAction(h,a,now){
 if(a.type!=="road-encounter")return null;
 const e=encounterById(a.encounter,now);
 check(e&&!e.shared,"Встреча завершилась или недоступна.",409);
 check(!h.journey&&nearRoadEncounter(h,e,now),"Остановись рядом с путешественником или находкой.",409);
 check(!encounterRecord(h,e.id),"Эта встреча уже завершена.",409);
 if(e.offer){check(h.gold>=e.offer.price,"Недостаточно септимов.",409);h.gold-=e.offer.price;h.inventory[e.offer.item]=(h.inventory[e.offer.item]||0)+e.offer.quantity;}
 else{h.gold+=e.gold;h.xp+=e.xp;if(e.item)h.inventory[e.item]=(h.inventory[e.item]||0)+1;}
 rememberEncounter(h,e,now,"done");log(h,now,(e.wilderness?"Встреча в открытом мире: ":"Дорожная встреча: ")+e.title);return h;
}
