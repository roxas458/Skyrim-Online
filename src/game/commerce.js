import {goods, tradeQuote} from "../../public/world.js";
import {recipes} from "../../public/lore.js";
import {improveSkill} from "../../public/character.js";

import {availableCount, shops, shopAllows} from "../../public/settlements.js";
import {check,log} from "./core.js";
export function commerceAction(h,action,now,c){
 const t=action.type;
 if(!["craft","buy","sell"].includes(t))return null;
  if (t === "craft") {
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
  }
  return h;
}
