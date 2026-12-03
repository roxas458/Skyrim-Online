import {goods} from "../../public/world.js";

import {improveSkill} from "../../public/character.js";

import {equipment, consumables, levelPoints, availableCount, itemName} from "../../public/settlements.js";
import {check,log} from "./core.js";
import {appearancePatch} from "../../public/appearance-presets.js";
import {survivalEnabled,survivalFood} from "../../public/survival.js";
export function personalAction(h,action,now){
 const t=action.type;
 if(t==="change-appearance"){
  check(!h.journey,"Остановись перед изменением внешности.",409);
  check(action.appearance&&typeof action.appearance==="object"&&!Array.isArray(action.appearance),"Выбери облик персонажа.");
  h.appearance=appearancePatch(h,action.appearance);return h;
 }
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
    const food=survivalEnabled(h)?survivalFood(action.item):0;
    check((food>0&&h.survival.hunger>0)||Object.keys(effect).some(k=>h.vitals[k]<h.vitals["max"+k[0].toUpperCase()+k.slice(1)]),"Характеристики уже полные.",409);
    if(food)h.survival.hunger=Math.max(0,h.survival.hunger-food);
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
 return null;
}
