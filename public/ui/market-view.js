import {goods,tradeQuote} from "../world.js";
import {shopAllows} from "../settlements.js";
import {itemWeight} from "../inventory.js";
export function marketItems(hero,merchant,place,{marketSearch,marketCategory,now,esc,btn}){
 const categories={weapons:"Оружие",equipment:"Одежда и броня",potions:"Зелья",food:"Пища",ingredients:"Ингредиенты",materials:"Материалы",books:"Книги",misc:"Прочее"};
 const query=marketSearch.trim().toLocaleLowerCase("ru");
 const list=goods.filter(g=>shopAllows(merchant,g)&&(marketCategory==="all"||g.category===marketCategory)&&g.name.toLocaleLowerCase("ru").includes(query));
 return list.length?Object.entries(categories).map(([id,name])=>{
 const items=list.filter(g=>g.category===id);
 return items.length?'<h3>'+esc(name)+'</h3>'+items.map(g=>{const q=tradeQuote(g,place,now(),hero);return '<div class="market-entry"><div><b>'+esc(g.name)+'</b><small>В сумке '+(hero.inventory[g.id]||0)+' · Вес '+itemWeight(g.id)+'</small></div><div class="dlg-actions">'+btn("Купить · "+q.buy,"buy-"+g.id)+btn("Продать · "+q.sell,"sell-"+g.id)+'</div></div>';}).join(""):"";
 }).join(""):"<p>Предметы не найдены.</p>";
}
