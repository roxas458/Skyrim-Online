import {holdReputation} from "../../public/world.js";
import {courts, thaneThreshold} from "../../public/lore.js";
import {check,log} from "./core.js";
export function courtAction(h,action,now,c){
 const t=action.type;
  if (t === "thane") {
    check(courts[c.id], "Двор недоступен.");
    check(!(h.thanes||[]).includes(c.id),"Ты уже тан этого владения.",409);
    check(holdReputation(h,c.id)>=thaneThreshold,"Недостаточно репутации.",409);
    h.thanes ||= []; h.thanes.push(c.id); h.xp+=25;
    log(h,now,"Получен титул тана: "+c.name);
    return h;
  }
  return null;
}
