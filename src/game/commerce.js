import {perkBonus} from "../../public/data/perks.js";
import {goods, tradeQuote} from "../../public/world.js";
import {recipes} from "../../public/lore.js";
import {improveSkill} from "../../public/character.js";

import {availableCount, shops, shopAllows} from "../../public/settlements.js";
import {check,log} from "./core.js";
import {addStat} from "./statistics.js";
import {economyDay,shopHours,stockState,economyQuote,stockKey} from "../../public/economy.js";
export function commerceAction(h,action,now,c,context={}){
 const t=action.type;
 if(!["craft","buy","sell"].includes(t))return null;
  if (t === "craft") {
    const recipe=recipes.find(r=>r.id===action.item);
    check(recipe,"Неизвестный рецепт.");
    check(Object.entries(recipe.requires).every(([id,n])=>availableCount(h,id)>=n),"Не хватает материалов.",409);
    for(const [id,n] of Object.entries(recipe.requires))h.inventory[id]-=n;
    h.inventory[recipe.id]=(h.inventory[recipe.id]||0)+1;
    h.crafted=(h.crafted||0)+1; h.xp+=3+Math.round(3*perkBonus(h,"craftXP","smithing"));
    if(recipe.id==="ingot"||recipe.skill==="smithing")improveSkill(h,"smithing");
    log(h,now,"Изготовлено: "+recipe.name);
  } else if (t === "buy" || t === "sell") {
    const item=goods.find(g=>g.id===action.item);
    const shop=shops(c.id).find(s=>s.id===(action.shop??"market"));
    check(item && shopAllows(shop,item),"Этот товар недоступен у выбранного торговца.");
    const quantity=action.quantity??1;
    check(Number.isSafeInteger(quantity)&&quantity>=1&&quantity<=20,"Количество от 1 до 20.");
    check(shopHours(shop,now).available,"Магазин закрыт. Проверь часы работы.",409);
    const day=economyDay(now),market=context.market;
    const delta=market?.place===c.id&&market.day===day?(market.deltas[stockKey(shop.id,item.id)]||0):0;
    const stock=stockState(c.id,shop,item,now,delta);
    check(t==="buy"?stock.count>=quantity:stock.count+quantity<=stock.capacity,t==="buy"?"На складе недостаточно товара.":"Склад торговца переполнен.",409);
    const quote=economyQuote(item,c.id,shop,now,h,delta,stock),count=h.inventory[item.id]||0;
    if(action.expectedPrice!==undefined)check(Number.isSafeInteger(action.expectedPrice)&&action.expectedPrice===quote[t],"Цена изменилась. Проверь новую стоимость и повтори сделку.",409);
    if(t==="sell"&&market?.development)check(market.development.merchantCash[shop.id]>=quote.sell*quantity,"У торговца недостаточно септимов.",409);
    if(t==="buy"){check(h.gold>=quote.buy*quantity,"Недостаточно септимов.");h.gold-=quote.buy*quantity;h.inventory[item.id]=count+quantity;}
    else{check(availableCount(h,item.id)>=quantity,"В сумке недостаточно свободного товара.");h.gold+=quote.sell*quantity;h.inventory[item.id]=count-quantity;if(h.inventory[item.id]===0)h.favorites=(h.favorites||[]).filter(id=>id!==item.id);}
    context.trade={place:c.id,shop:shop.id,item:item.id,day,revision:market?.revision,delta,nextDelta:delta+(t==="buy"?-quantity:quantity),cashDelta:t==="buy"?quote.buy*quantity:-quote.sell*quantity,tax:t==="buy"?Math.floor(quote.buy*quantity*.02):0};
    addStat(h,t==="buy"?"bought":"sold",quantity);
    improveSkill(h,"speech");
    log(h,now,(t==="buy"?"Куплено: ":"Продано: ")+item.name+" × "+quantity);
  }
  return h;
}
