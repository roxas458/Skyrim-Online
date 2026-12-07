import {perkById,perkStatus,learnedPerks,perkBonus} from "../../public/perks.js";
import {goods} from "../../public/world.js";


import {equipment, consumables, levelPoints, availableCount, itemName} from "../../public/settlements.js";
import {check,log} from "./core.js";
import {appearancePatch} from "../../public/appearance-presets.js";
import {survivalEnabled,survivalFood} from "../../public/survival.js";
export function personalAction(h,action,now){
 const t=action.type;
 if(t==="perk-unlock"){const p=perkById(action.perk),s=perkStatus(h,p);check(s.status==="available",s.reason,409);h.perks=[...learnedPerks(h),p.id];log(h,now,"Изучена способность: "+p.name);return h;}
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
    for(const [k,n] of Object.entries(effect))h.vitals[k]=Math.min(h.vitals["max"+k[0].toUpperCase()+k.slice(1)],h.vitals[k]+Math.round(n*(1+(goods.find(g=>g.id===action.item)?.category==="potions"?perkBonus(h,"potion","alchemy"):0))));
    h.inventory[action.item]--;if(h.inventory[action.item]===0)h.favorites=(h.favorites||[]).filter(id=>id!==action.item);return h;
  }
 return null;
}
