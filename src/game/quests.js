import {city, cities, goods, reward, cityContract, contractDay} from "../../public/world.js";
import {check,log} from "./core.js";
import {addStat} from "./statistics.js";
import {npcById} from "../../public/npcs.js";
import {interactionState} from "../../public/proximity.js";
export function questsAction(h,action,now,c){
 const t=action.type;
 if(!["talk","accept","deliver","contract","gather"].includes(t))return null;
  if(t==="talk"){
    const npc=npcById(c.id+"-resident");check(npc&&interactionState(h,npc,now).canTalk,"Подойди ближе к жителю.",409);
    if (!h.talked.includes(c.id)) h.talked.push(c.id);
  } else if (t === "accept") {
    check(
      !h.quest && !h.completed.includes(c.id),
      "Это поручение сейчас недоступно.",
      409,
    );
    h.quest = c.id;
    if (!h.talked.includes(c.id)) h.talked.push(c.id);
    log(h, now, "Принято поручение «" + c.quest + "»");
  } else if (t === "deliver") {
    const q = city(h.quest);
    check(q && q.to === h.place, "Доставь посылку адресату.", 409);
    h.completed.push(q.id);
    h.quest = null;
    h.gold += 25 + reward(h.race, "gold");
    h.xp += 25 + reward(h.race, "xp");
    log(h, now, "Завершено поручение «" + q.quest + "»");
  } else if (t === "contract") {
    const contract = cityContract(c.id);
    // Existing characters have no contract state until their first completion.
    const previous = h.localContracts?.[c.id];
    const day = contractDay(now);
    check(previous?.day !== day, "Сегодня контракт уже выполнен.", 409);
    const count = h.inventory[contract.good.id] || 0;
    check(count >= contract.quantity, "Недостаточно ресурсов для контракта.", 409);
    h.inventory[contract.good.id] = count - contract.quantity;
    h.gold += contract.gold;
    h.xp += contract.xp;
    h.localContracts ||= {};
    h.localContracts[c.id] = { day, total: (previous?.total || 0) + 1 };
    log(h, now, "Выполнен городской контракт: " + c.name);
  } else if (t === "gather") {
    check(
      now - h.gathered >= 15000,
      "Место сбора восстановится через несколько секунд.",
      409,
    );
    const g = goods[cities.indexOf(c) % 3];
    h.gathered = now;
    h.inventory[g.id] =
      (h.inventory[g.id] || 0) + ([5, 6, 7].includes(h.race) ? 2 : 1);
    addStat(h,"gathered",[5,6,7].includes(h.race)?2:1);
    h.xp += 2;
    log(h, now, "Добыт ресурс «" + g.name + "»");
  }
  return h;
}
