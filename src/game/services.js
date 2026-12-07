import {goods, price, level} from "../../public/world.js";

import {improveSkill, skillValue, skillName} from "../../public/character.js";

import {inns, homes, trainers, trainingPrice, availableTraining, availableCount, validSkill} from "../../public/settlements.js";
import {check,log} from "./core.js";
import {shopHours} from "../../public/economy.js";
import {restoreSurvival} from "../../public/survival.js";
import {furnishingPlans} from "../../public/development.js";
export function servicesAction(h,action,now,c){
 const t=action.type;
 if(!["rest","house-buy","deposit","withdraw","train","house-furnish"].includes(t))return null;
  if(t==="rest"){
    check(inns[c.id],"Таверна недоступна.");
    const own=!!h.properties?.[c.id];
    check(!action.home||own,"У тебя нет дома в этом городе.",409);
    check(action.home||shopHours({id:"inn"},now).available,"Таверна закрыта. Часы работы 10:00–23:00.",409);
    const cost=action.home?0:10;
    check(h.gold>=cost,"Недостаточно септимов.",409);
    check((h.restUntil||0)<=now,"Ты уже недавно отдыхал.",409);
    h.gold-=cost;h.restUntil=now+60000;
    for(const k of ["health","magicka","stamina"])h.vitals[k]=h.vitals["max"+k[0].toUpperCase()+k.slice(1)];
    restoreSurvival(h,now);
    log(h,now,"Отдых: "+(action.home?homes[c.id].name:inns[c.id][0]));
  } else if(t==="house-buy"){
    const house=homes[c.id];
    check(house,"В этом городе пока нет продаваемого дома.");
    check(!h.properties?.[c.id],"Дом уже принадлежит тебе.",409);
    check((h.thanes||[]).includes(c.id),"Сначала заслужи титул тана.",409);
    check(h.gold>=house.price,"Недостаточно септимов.",409);
    h.gold-=house.price;h.properties||={};h.properties[c.id]={chest:{}};
    log(h,now,"Приобретён дом: "+house.name);
  } else if(t==="house-furnish"){
    const prop=h.properties?.[c.id],plan=furnishingPlans.find(p=>p.id===action.plan);check(prop&&plan,"Нужен собственный дом и известный план.",409);
    check(!prop.furnishings?.includes(plan.id),"Улучшение уже построено.",409);check(h.gold>=plan.gold&&Object.entries(plan.requires).every(([id,n])=>availableCount(h,id)>=n),"Не хватает золота или материалов.",409);
    h.gold-=plan.gold;for(const [id,n] of Object.entries(plan.requires))h.inventory[id]-=n;prop.furnishings=[...(prop.furnishings||[]),plan.id];h.xp+=5;log(h,now,"Обустройство дома: "+plan.name);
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
  }
  return h;
}
