import {factions} from "../../public/world.js";
import {check,log} from "./core.js";
export function factionsAction(h,action,now,c){
 const t=action.type;
  if (t === "join") {
    check(
      !h.faction && factions.includes(action.faction),
      "Выбери доступную фракцию.",
    );
    h.faction = action.faction;
    log(h, now, "Вступление во фракцию «" + h.faction + "»");
    return h;
  }
  return null;
}
