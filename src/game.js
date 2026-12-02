import {
  city,
  cities,
  races,
  factions,
  goods,
  price,
  travelTime,
  reward,
  level,
  cityContract,
  contractDay,
  validPoint, pointOf, distance, basePosition, worldPosition, nearbyCity, walkingSeconds,
} from "../public/world.js";
export class GameError extends Error {
  constructor(message, status = 400) {
    super(message);
    this.status = status;
  }
}
export function check(condition, message, status) {
  if (!condition) throw new GameError(message, status);
}
export function createHero(name, race) {
  check(
    typeof name === "string" &&
      /^[\p{L}][\p{L}\p{N} -]{1,23}$/u.test(name.trim()),
    "Имя должно содержать от 2 до 24 букв, цифр, пробелов или дефисов.",
  );
  check(Number.isInteger(race) && races[race], "Выбери народ героя.");
  return {
    name: name.trim(),
    race,
    place: "whiterun",
    position: pointOf(city("whiterun")),
    journey: null,
    gold: 25,
    xp: 0,
    inventory: {},
    quest: null,
    completed: [],
    visited: ["whiterun"],
    faction: null,
    gathered: 0,
    talked: [],
    history: [],
    localContracts: {},
  };
}
function log(h, now, text) {
  h.history.unshift({ time: now, text });
  h.history = h.history.slice(0, 40);
}
function settle(h, position, now) {
  const at=nearbyCity(position);
  h.position=pointOf(at||position); h.journey=null;
  if(at){h.place=at.id; if(!h.visited.includes(at.id)) h.visited.push(at.id); log(h,now,"Прибытие в "+at.name);}
  else log(h,now,"Остановка в пути");
}
export function arrive(h,now) {
  if(h.journey && h.journey.end<=now){settle(h,worldPosition(h,h.journey.end),now);return true;}
  return false;
}
export function act(h, action, now) {
  arrive(h,now);
  const t=action.type;
  if(t==="walk"||t==="travel"||t==="stop"){
    const from=worldPosition(h,now);
    if(t==="stop"){check(h.journey,"Герой уже остановился.",409);settle(h,from,now);return h;}
    const dest=t==="travel"?city(action.to):action.point;
    check(validPoint(dest),"Выбери точку внутри карты.");
    const target=pointOf(nearbyCity(dest)||dest);
    check(distance(from,target)>0.05,"Ты уже в этой точке.");
    h.position=pointOf(from);
    h.journey={to:nearbyCity(target)?.id||null,from:pointOf(from),target,start:now,end:now+walkingSeconds(from,target,h.race)*1000};
    return h;
  }
  check(!h.journey,"Дождись окончания путешествия.",409);
  const c=nearbyCity(basePosition(h));
  check(c,"Для этого действия нужно прибыть в город.",409);
  if(t==="talk"){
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
    const g = goods[cities.indexOf(c) % goods.length];
    h.gathered = now;
    h.inventory[g.id] =
      (h.inventory[g.id] || 0) + ([5, 6, 7].includes(h.race) ? 2 : 1);
    h.xp += 2;
    log(h, now, "Добыт ресурс «" + g.name + "»");
  } else if (t === "buy" || t === "sell") {
    const g = goods.find((g) => g.id === action.item);
    check(g, "Товар неизвестен.");
    const cost = price(g, c.id, now),
      count = h.inventory[g.id] || 0;
    if (t === "buy") {
      check(h.gold >= cost, "Недостаточно септимов.");
      h.gold -= cost;
      h.inventory[g.id] = count + 1;
    } else {
      check(count > 0, "В сумке нет этого товара.");
      h.gold += Math.max(1, cost - 3);
      h.inventory[g.id] = count - 1;
    }
  } else if (t === "join") {
    check(
      !h.faction && factions.includes(action.faction),
      "Выбери доступную фракцию.",
    );
    h.faction = action.faction;
    log(h, now, "Вступление во фракцию «" + h.faction + "»");
  } else {
    throw new GameError("Неизвестное действие.");
  }
  return h;
}
export function publicHero(h, now) {
  arrive(h, now);
  return {
    name: h.name,
    place: h.place,
    position: basePosition(h),
    atCity: !h.journey && !!nearbyCity(basePosition(h)),
    race: h.race,
    level: level(h.xp),
    journey: h.journey,
  };
}
