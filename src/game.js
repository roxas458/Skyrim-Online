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
  holdReputation, tradeQuote,
  contractDay,
  validPoint, pointOf, distance, basePosition, worldPosition, nearbyCity, walkingSeconds, location, nearbySite, nearbyLocation, SPRINT_MULTIPLIER,
} from "../public/world.js";
import {courts, merchants, recipes, thaneThreshold} from "../public/lore.js";
import {createSkills,initialVitals,vitalsAt,improveSkill,skillValue,skillName} from "../public/character.js";
import {guardianNames,siteCooldown} from "../public/locations.js";
import {inns,homes,equipment,consumables,trainers,trainingPrice,availableTraining,levelPoints,availableCount,shops,shopAllows,validSkill,itemName} from "../public/settlements.js";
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
    thanes: [],
    crafted: 0,
    skills: createSkills(race),
    vitals: initialVitals(race),
    equipped:{}, properties:{}, training:{}, attributePointsUsed:0,
    discovered:[], surveyed:[], siteWork:{}, guardian:null, guardianProgress:0,
    favorites:[],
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
  else {
    const landmark=nearbySite(position);
    if(landmark){
      h.position=pointOf(landmark);h.discovered||=[];
      if(!h.discovered.includes(landmark.id)){h.discovered.push(landmark.id);h.xp+=8;log(h,now,"Открыта локация: "+landmark.name);}
      else log(h,now,"Прибытие: "+landmark.name);
    }else log(h,now,"Остановка в пути");
  }
}
export function arrive(h,now) {
  if(h.journey && h.journey.end<=now){settle(h,worldPosition(h,h.journey.end),now);return true;}
  return false;
}
export function act(h, action, now) {
  arrive(h,now);
  h.vitals=vitalsAt(h,now);
  h.skills={...createSkills(h.race),...h.skills};
  const t=action.type;
  if(t==="attribute"){
    const stat=action.stat;
    check(["health","magicka","stamina"].includes(stat),"Неизвестная характеристика.");
    check(levelPoints(h)>0,"Нет доступных очков характеристик.",409);
    const cap="max"+stat[0].toUpperCase()+stat.slice(1);
    h.vitals[cap]+=10;h.vitals[stat]+=10;h.attributePointsUsed=(h.attributePointsUsed||0)+1;
    log(h,now,"Повышена характеристика.");return h;
  }
  if(t==="favorite"||t==="discard"){
    const id=action.item;
    check(goods.some(g=>g.id===id),"Неизвестный предмет.");
    check((h.inventory[id]||0)>0,"Предмета нет в сумке.",409);
    if(t==="favorite"){
      h.favorites=Array.isArray(h.favorites)?h.favorites:[];
      h.favorites=h.favorites.includes(id)?h.favorites.filter(x=>x!==id):[...h.favorites,id];
    }else{
      check(availableCount(h,id)>0,"Сначала сними предмет.",409);
      h.inventory[id]--;
      if(h.inventory[id]===0)h.favorites=(h.favorites||[]).filter(x=>x!==id);
      log(h,now,"Оставлен предмет: "+itemName(id));
    }
    return h;
  }
  if(t==="equip"||t==="unequip"){
    const item=equipment[action.item];
    check(item,"Этот предмет нельзя экипировать.");
    h.equipped||={};
    if(t==="equip"){check((h.inventory[action.item]||0)>0,"Предмета нет в сумке.",409);h.equipped[item.slot]=action.item;}
    else{check(h.equipped[item.slot]===action.item,"Предмет не надет.",409);delete h.equipped[item.slot];}
    return h;
  }
  if(t==="consume"){
    const effect=consumables[action.item];
    check(effect,"Этот предмет нельзя использовать.");
    check(availableCount(h,action.item)>0,"Предмета нет в сумке.",409);
    check(Object.keys(effect).some(k=>h.vitals[k]<h.vitals["max"+k[0].toUpperCase()+k.slice(1)]),"Характеристики уже полные.",409);
    for(const [k,n] of Object.entries(effect))h.vitals[k]=Math.min(h.vitals["max"+k[0].toUpperCase()+k.slice(1)],h.vitals[k]+n);
    h.inventory[action.item]--;return h;
  }
  if(t==="heal-spell"){
    check(h.vitals.health<h.vitals.maxHealth,"Здоровье уже полное.",409);
    check(h.vitals.magicka>=20,"Недостаточно магии.",409);
    h.vitals.magicka-=20;h.vitals.health=Math.min(h.vitals.maxHealth,h.vitals.health+25);improveSkill(h,"restoration");return h;
  }
  if(t==="light-spell"){
    check(h.vitals.magicka>=20,"Недостаточно магии.",409);
    check((h.lightUntil||0)<=now,"Заклинание уже действует.",409);
    h.vitals.magicka-=20;h.lightUntil=now+20000;improveSkill(h,"alteration");return h;
  }
  if(t==="sprint"){
    check(h.journey && !h.journey.sprint,"Сначала начни обычное движение.",409);
    check(h.vitals.stamina>=25,"Недостаточно выносливости.",409);
    const from=worldPosition(h,now),target=h.journey.target||location(h.journey.to);
    h.vitals.stamina-=25;
    h.position=pointOf(from);
    h.journey={...h.journey,from:pointOf(from),target:pointOf(target),start:now,end:now+Math.max(1000,Math.ceil(walkingSeconds(from,target,h.race)/SPRINT_MULTIPLIER)*1000),sprint:true};
    return h;
  }
  if(t==="walk"||t==="travel"||t==="stop"){
    const from=worldPosition(h,now);
    if(t==="stop"){check(h.journey,"Герой уже остановился.",409);settle(h,from,now);return h;}
    const dest=t==="travel"?location(action.to):action.point;
    check(validPoint(dest),"Выбери точку внутри карты.");
    const target=pointOf(nearbyLocation(dest)||dest);
    check(distance(from,target)>0.05,"Ты уже в этой точке.");
    h.position=pointOf(from);
    h.journey={to:nearbyLocation(target)?.id||null,from:pointOf(from),target,start:now,end:now+walkingSeconds(from,target,h.race)*1000};
    return h;
  }
  check(!h.journey,"Дождись окончания путешествия.",409);
  if(t==="site-work"||t==="survey"||t==="guardian"){
    const p=nearbySite(basePosition(h));
    check(p&&p.id===action.site,"Сначала доберись до указанной локации.",409);
    if(t==="guardian"){
      check(p.type==="stone"&&Object.hasOwn(guardianNames,action.guardian),"Здесь нельзя выбрать такое благословение.");
      if(h.guardian!==action.guardian){h.guardian=action.guardian;h.guardianProgress=0;log(h,now,"Благословение: "+guardianNames[h.guardian]);}
    }else if(t==="site-work"){
      check(p.resource,"Здесь нет доступного ресурса.");
      h.siteWork||={};
      check(!Object.hasOwn(h.siteWork,p.id)||now-h.siteWork[p.id]>=siteCooldown,"Ресурс ещё не восстановился.",409);
      check(h.vitals.stamina>=10,"Недостаточно выносливости.",409);
      h.vitals.stamina-=10;h.siteWork[p.id]=now;h.inventory[p.resource]=(h.inventory[p.resource]||0)+([5,6,7].includes(h.race)?2:1);h.xp+=3;
      log(h,now,"Сбор ресурсов: "+p.name);
    }else{
      check(["fort","ruin","cave","landmark"].includes(p.type),"Здесь недоступно исследование.");
      h.surveyed||=[];check(!h.surveyed.includes(p.id),"Локация уже исследована.",409);
      h.surveyed.push(p.id);h.xp+=12;h.gold+=10;
      log(h,now,"Исследована локация: "+p.name);
    }
    return h;
  }
  const c=nearbyCity(basePosition(h));
  check(c,"Для этого действия нужно прибыть в город.",409);
  if(t==="rest"){
    check(inns[c.id],"Таверна недоступна.");
    const own=!!h.properties?.[c.id];
    check(!action.home||own,"У тебя нет дома в этом городе.",409);
    const cost=action.home?0:10;
    check(h.gold>=cost,"Недостаточно септимов.",409);
    check((h.restUntil||0)<=now,"Ты уже недавно отдыхал.",409);
    h.gold-=cost;h.restUntil=now+60000;
    for(const k of ["health","magicka","stamina"])h.vitals[k]=h.vitals["max"+k[0].toUpperCase()+k.slice(1)];
    log(h,now,"Отдых: "+(action.home?homes[c.id].name:inns[c.id][0]));
  } else if(t==="house-buy"){
    const house=homes[c.id];
    check(house,"В этом городе пока нет продаваемого дома.");
    check(!h.properties?.[c.id],"Дом уже принадлежит тебе.",409);
    check((h.thanes||[]).includes(c.id),"Сначала заслужи титул тана.",409);
    check(h.gold>=house.price,"Недостаточно септимов.",409);
    h.gold-=house.price;h.properties||={};h.properties[c.id]={chest:{}};
    log(h,now,"Приобретён дом: "+house.name);
  } else if(t==="deposit"||t==="withdraw"){
    const prop=h.properties?.[c.id];
    check(prop,"Тебе нужен собственный дом в этом городе.",409);
    check(goods.some(g=>g.id===action.item),"Неизвестный предмет.");
    const quantity=action.quantity??1;
    check(Number.isSafeInteger(quantity)&&quantity>=1&&quantity<=20,"Количество от 1 до 20.");
    const chest=prop.chest||={};
    const item=action.item;
    if(t==="deposit"){check(availableCount(h,item)>=quantity,"Недостаточно свободных предметов.",409);h.inventory[item]-=quantity;chest[item]=(chest[item]||0)+quantity;}
    else{check((chest[item]||0)>=quantity,"В сундуке недостаточно предметов.",409);chest[item]-=quantity;h.inventory[item]=(h.inventory[item]||0)+quantity;}
  } else if(t==="train"){
    const id=action.skill;
    check(validSkill(id)&&trainers[c.id]?.includes(id),"В городе нет такого наставника.");
    check(availableTraining(h)>0,"Лимит обучения на этом уровне исчерпан.",409);
    check(skillValue(h,id)<75,"Наставник больше не может повысить этот навык.",409);
    const cost=trainingPrice(h,id);
    check(h.gold>=cost,"Недостаточно септимов.",409);
    h.gold-=cost;h.training||={};const lv=level(h.xp);h.training[lv]=(h.training[lv]||0)+1;
    improveSkill(h,id);log(h,now,"Обучение: "+skillName(id));
  } else if(t==="talk"){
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
    h.xp += 2;
    log(h, now, "Добыт ресурс «" + g.name + "»");
  } else if (t === "thane") {
    check(courts[c.id], "Двор недоступен.");
    check(!(h.thanes||[]).includes(c.id),"Ты уже тан этого владения.",409);
    check(holdReputation(h,c.id)>=thaneThreshold,"Недостаточно репутации.",409);
    h.thanes ||= []; h.thanes.push(c.id); h.xp+=25;
    log(h,now,"Получен титул тана: "+c.name);
  } else if (t === "craft") {
    const recipe=recipes.find(r=>r.id===action.item);
    check(recipe,"Неизвестный рецепт.");
    check(Object.entries(recipe.requires).every(([id,n])=>availableCount(h,id)>=n),"Не хватает материалов.",409);
    for(const [id,n] of Object.entries(recipe.requires))h.inventory[id]-=n;
    h.inventory[recipe.id]=(h.inventory[recipe.id]||0)+1;
    h.crafted=(h.crafted||0)+1; h.xp+=3;
    if(recipe.id==="ingot"||recipe.skill==="smithing")improveSkill(h,"smithing");
    log(h,now,"Изготовлено: "+recipe.name);
  } else if (t === "buy" || t === "sell") {
    const item=goods.find(g=>g.id===action.item);
    const shop=shops(c.id).find(s=>s.id===(action.shop??"market"));
    check(item && shopAllows(shop,item),"Этот товар недоступен у выбранного торговца.");
    const quantity=action.quantity??1;
    check(Number.isSafeInteger(quantity)&&quantity>=1&&quantity<=20,"Количество от 1 до 20.");
    const quote=tradeQuote(item,c.id,now,h),count=h.inventory[item.id]||0;
    if(t==="buy"){check(h.gold>=quote.buy*quantity,"Недостаточно септимов.");h.gold-=quote.buy*quantity;h.inventory[item.id]=count+quantity;}
    else{check(availableCount(h,item.id)>=quantity,"В сумке недостаточно свободного товара.");h.gold+=quote.sell*quantity;h.inventory[item.id]=count-quantity;}
    improveSkill(h,"speech");
    log(h,now,(t==="buy"?"Куплено: ":"Продано: ")+item.name+" × "+quantity);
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
    site: !h.journey ? nearbySite(basePosition(h))?.id||null : null,
    race: h.race,
    level: level(h.xp),
    journey: h.journey,
  };
}
