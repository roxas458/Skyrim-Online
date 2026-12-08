import {survivalAt,survivalEnabled,restoreSurvival} from "../../public/survival.js";
import {check,log} from "./core.js";
export function survivalAction(h,action,now){
 if(action.type==="survival-mode"){
  check(typeof action.enabled==="boolean","Выбери режим выживания.");
  check(!h.journey,"Остановись перед сменой режима.",409);
  const old=survivalAt(h,now);
  if(action.enabled&&!old.enabled)h.survival={enabled:true,hunger:0,fatigue:0,cold:0,updatedAt:now};
  if(!action.enabled)h.survival={enabled:false,updatedAt:now};
  log(h,now,action.enabled?"Включён режим выживания":"Обычный режим");return h;
 }
 if(action.type==="camp-rest"){
  check(survivalEnabled(h),"Режим выживания выключен.");
  check(!h.journey,"Остановись перед отдыхом.",409);
  check((h.restUntil||0)<=now,"Герой недавно отдыхал.",409);
  check((h.inventory.supply||0)>0,"Для лагеря нужен дорожный набор.",409);
  h.survival=survivalAt(h,now);h.survival.fatigue=Math.max(0,h.survival.fatigue-45);h.survival.cold=0;
  h.restUntil=now+60000;log(h,now,"Отдых в походном лагере");return h;
 }
 return null;
}
