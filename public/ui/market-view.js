import {goods} from "../world.js";
import {icon} from "../icons.js";
import {eventAt} from "../world-events.js";
import {economyDay,stockState,stockKey,economyQuote,shopHours} from "../economy.js";
import {hoursText} from "./settlement-view.js";
import {shopAllows} from "../settlements.js";
import {itemWeight} from "../inventory.js";
import {equipment,consumables} from "../settlements.js";
import {investorPanel} from "./development-view.js";
import {itemRarity,rarityLabels,localSpecialty} from "../item-distribution.js";
function itemStats(g){const eq=equipment[g.id],effect=consumables[g.id];return eq?(eq.damage?"Урон "+eq.damage:eq.armor?"Защита "+eq.armor:"Украшение / одежда"):effect?Object.entries(effect).map(([k,v])=>({health:"Здоровье",magicka:"Магия",stamina:"Выносливость"}[k]||k)+" +"+v).join(" · "):"";}
export function marketItems(hero,merchant,place,{marketSearch,marketCategory,now,esc,btn,market}){
 const categories={weapons:"Оружие",equipment:"Одежда и броня",potions:"Зелья",food:"Пища",ingredients:"Ингредиенты",materials:"Материалы",books:"Книги",misc:"Прочее"};
 const query=marketSearch.trim().toLocaleLowerCase("ru"),time=now(),hours=shopHours(merchant,time);
 const deltas=market?.place===place&&market.day===economyDay(time)?market.deltas:{};
 const header='<div class="settlement-service market-status"><b class="'+(hours.available?"service-open":"service-closed")+'">'+(hours.available?"Открыто":"Закрыто")+'</b><span>'+hoursText(hours)+' · Общий склад</span></div>';
 const list=goods.filter(g=>shopAllows(merchant,g)&&(marketCategory==="all"||g.category===marketCategory)&&g.name.toLocaleLowerCase("ru").includes(query));
 const event=eventAt(place,time),news=event?'<div class="market-event"><b>'+esc(event.title)+'</b> · Местные цены и запасы меняются. '+btn("Новости","events:"+place)+'</div>':"";
 return header+investorPanel(hero,merchant,place,market,time,esc,btn)+news+(list.length?Object.entries(categories).map(([id,name])=>{
 const items=list.filter(g=>g.category===id);
 return items.length?'<h3 class="market-category-heading">'+esc(name)+' <small>'+items.length+'</small></h3>'+items.map(g=>{const delta=deltas[stockKey(merchant.id,g.id)]||0,stock=stockState(place,merchant,g,time,delta),q=economyQuote(g,place,merchant,time,hero,delta);const buy=hours.available&&stock.count>0?btn("Купить · "+q.buy,"buy-"+g.id):'<button disabled>Купить · '+q.buy+'</button>';const sell=hours.available&&stock.count<stock.capacity&&(market?.place!==place||!market.development||market.development.merchantCash[merchant.id]>=q.sell)?btn("Продать · "+q.sell,"sell-"+g.id):'<button disabled>Продать · '+q.sell+'</button>';return '<div class="market-entry"><div class="market-item-info"><i class="market-item-icon" aria-hidden="true">'+icon(g.icon||"bag",23)+'</i><div><b>'+esc(g.name)+'</b><small>В сумке '+(hero.inventory[g.id]||0)+' · Вес '+itemWeight(g.id)+'</small>'+'<small>'+esc(rarityLabels[itemRarity(g)])+(localSpecialty(g,place)?" · Местный товар":"")+'</small>'+(itemStats(g)?'<small>'+esc(itemStats(g))+'</small>':"")+'<small class="'+(stock.count===0?"service-closed":"service-open")+'">В продаже: '+stock.count+'</small>'+(stock.delivered?'<small class="caravan-delivery">Поставка сегодня: +'+stock.delivered+' ед.</small>':"")+'</div></div><div class="dlg-actions market-price-actions">'+buy+sell+'</div></div>';}).join(""):"";
 }).join(""):"<p>Предметы не найдены.</p>");
}
