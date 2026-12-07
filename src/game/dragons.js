import {nearbyDragons} from "../../public/dragons.js";
import {check,log} from "./core.js";
export function dragonAction(h,a,now){
 if(a.type!=="dragon-observe")return null;
 const d=nearbyDragons(h,now).find(d=>d.id===a.id);
 check(d,"Дракон сейчас вне поля зрения.",409);
 const journal=h.dragonJournal||{},old=journal[d.dragon];
 check(old?.flight!==d.id,"Это наблюдение уже записано.",409);
 h.dragonJournal={...journal,[d.dragon]:{first:old?.first??now,last:now,count:(old?.count||0)+1,hold:d.hold,flight:d.id}};
 log(h,now,"Наблюдение дракона · "+d.hold);return h;
}
