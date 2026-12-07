import {goods} from "../world.js";
import {icon} from "../icons.js";
import {eventAt} from "../world-events.js";
import {economyDay,stockState,stockKey,economyQuote,shopHours} from "../economy.js";
import {hoursText} from "./settlement-view.js";
import {shopAllows,equipment,consumables,availableCount,armorRating} from "../settlements.js";
import {itemWeight,totalWeight} from "../inventory.js";
import {itemArt} from "../item-art.js";
import {investorPanel} from "./development-view.js";
import {itemRarity,rarityLabels,localSpecialty} from "../item-distribution.js";
import {gearState,enhancedValue,upgradeNames,enchantmentById} from "../data/crafting.js";

export const tradeCategories=Object.freeze({all:"Всё",weapons:"Оружие",equipment:"Одежда и броня",potions:"Зелья",food:"Пища",ingredients:"Ингредиенты",materials:"Материалы",books:"Книги",misc:"Разное"});
export const TRADE_PAGE_SIZE=24;
export function defaultTradeView(){return {mode:"buy",category:"all",query:"",selected:null,page:0,quantity:1,pane:"list",sort:"name"};}
const fmt=n=>String(Math.round(n*10)/10);
const typeOf=g=>tradeCategories[g.category]?g.category:"misc";
export function tradeSelection(hero,merchant,place,time,market,view={}){
 const mode=view.mode==="sell"?"sell":"buy",category=Object.hasOwn(tradeCategories,view.category)?view.category:"all",query=String(view.query||"").trim().toLocaleLowerCase("ru");
 const local=market?.place===place&&market.day===economyDay(time)?market:null,delta=local?.deltas||{},cash=local?.development?.merchantCash?.[merchant.id],hours=shopHours(merchant,time);
 const rows=goods.filter(g=>shopAllows(merchant,g)&&(mode==="buy"||hero.inventory?.[g.id]>0)).map(g=>{
  const d=delta[stockKey(merchant.id,g.id)]||0,stock=stockState(place,merchant,g,time,d),quote=economyQuote(g,place,merchant,time,hero,d,stock),owned=hero.inventory?.[g.id]||0,free=availableCount(hero,g.id);
  const max=hours.available?Math.max(0,Math.min(20,mode==="buy"?stock.count:free,mode==="buy"?Math.floor(hero.gold/quote.buy):stock.capacity-stock.count,mode==="sell"&&Number.isFinite(cash)?Math.floor(cash/quote.sell):20)):0;
  return {g,stock,quote,owned,free,max,price:quote[mode]};
 });
 const counts=Object.fromEntries(Object.keys(tradeCategories).map(k=>[k,rows.filter(r=>k==="all"||typeOf(r.g)===k).length]));
 const filtered=rows.filter(r=>(category==="all"||typeOf(r.g)===category)&&r.g.name.toLocaleLowerCase("ru").includes(query));
 filtered.sort((a,b)=>(view.sort==="price"?a.price-b.price:view.sort==="weight"?itemWeight(a.g.id)-itemWeight(b.g.id):0)||a.g.name.localeCompare(b.g.name,"ru")||a.g.id.localeCompare(b.g.id));
 const pages=Math.max(1,Math.ceil(filtered.length/TRADE_PAGE_SIZE)),page=Math.max(0,Math.min(pages-1,Number.isSafeInteger(view.page)?view.page:0));
 const visible=filtered.slice(page*TRADE_PAGE_SIZE,(page+1)*TRADE_PAGE_SIZE),selected=visible.find(r=>r.g.id===view.selected)||visible[0]||null;
 const selectionChanged=!!view.selected&&selected?.g.id!==view.selected;
 const quantity=!selectionChanged&&selected&&Number.isSafeInteger(view.quantity)?Math.max(1,Math.min(20,view.quantity)):1;
 return {mode,category,counts,filtered,visible,selected,page,pages,quantity,cash,hours};
}
function reason(r,mode,q,hours,cash,gold){
 if(!r)return "Выбери предмет";
 if(!hours.available)return "Лавка закрыта";
 if(mode==="buy"){if(r.stock.count<q)return "Недостаточно товара";if(gold<r.price*q)return "Недостаточно септимов";}
 else {if(r.free<q)return "Недостаточно свободных предметов";if(r.stock.capacity-r.stock.count<q)return "Склад заполнен";if(Number.isFinite(cash)&&cash<r.price*q)return "Недостаточно золота у торговца";}
 return "";
}
export function marketItems(hero,merchant,place,{now,esc,btn,market,options=[merchant],view=defaultTradeView(),selection=null}){
 const time=now(),s=selection||tradeSelection(hero,merchant,place,time,market,view),{mode,category,counts,visible,selected:r,quantity,hours,cash}=s;
 const title=mode==="buy"?"Купить":"Продать",disabled=reason(r,mode,quantity,hours,cash,hero.gold);
 const categoryMenu=side=>'<div class="trade-owner"><h3>'+esc(side==="buy"?merchant.seller:hero.name)+'</h3>'+Object.entries(tradeCategories).filter(([id])=>side!==mode||id==="all"||counts[id]>0||id===category).map(([id,name])=>'<button type="button" class="'+(side===mode&&id===category?"selected":"")+'" data-do="trade-category:'+side+':'+id+'" aria-pressed="'+(side===mode&&id===category)+'"><span>'+esc(name)+'</span>'+(side===mode?'<small>'+counts[id]+'</small>':"")+'</button>').join("")+'</div>';
 const g=r?.g,eq=g&&equipment[g.id],effect=g&&consumables[g.id],state=g&&mode==="sell"?gearState(hero,g.id):null;
 const stat=eq?.damage?["Урон",eq.damage]:eq?.armor?["Защита",eq.armor]:null;
 const worn=eq&&hero.equipped?.[eq.slot],current=worn&&equipment[worn],compare=stat&&current&&worn!==g.id?stat[1]-enhancedValue(hero,worn,current.damage||current.armor||0):null;
 const stats=g?[...(stat?[stat]:[]),["Вес",fmt(itemWeight(g.id))],["Цена",r.price]]:[];
 const effectText=effect?Object.entries(effect).map(([k,n])=>({health:"Здоровье",magicka:"Магия",stamina:"Выносливость"}[k]||k)+(n>=10000?" · полное восстановление":" +"+n)).join(" · "):"";
 const action=r?'<button type="button" class="trade-action" data-unit-price="'+r.price+'" data-do="'+mode+'-'+g.id+'" '+(disabled?'disabled aria-label="'+esc(disabled)+'"':"")+'><kbd>E</kbd>'+title+' · '+r.price*quantity+'</button>':"";
 const event=eventAt(place,time);
 return '<div class="tes-inventory tes-trade" data-trade-pane="'+(view.pane==="detail"?"detail":"list")+'"><header class="tes-inventory-top"><span>Торговля · '+esc(merchant.name)+'</span><span class="trade-status">'+(hours.available?"Открыто":"Закрыто")+' · '+esc(hoursText(hours))+'</span></header><div class="trade-switch"><nav aria-label="Торговые стойки">'+options.map(x=>btn(x.name,"shop-"+x.id,x.id===merchant.id?"btn":"outline")).join("")+'</nav><details class="trade-services"><summary>Лавка и поставки</summary>'+investorPanel(hero,merchant,place,market,time,esc,btn)+(event?'<p>'+esc(event.title)+' '+btn("Новости","events:"+place)+'</p>':"")+'<p>Общий склад · цена за единицу. Надетые и личные улучшенные вещи защищены от продажи.</p></details></div><div class="trade-mobile-switch"><button data-do="trade-pane:list" aria-pressed="'+(view.pane!=="detail")+'">Предметы</button><button data-do="trade-pane:detail" aria-pressed="'+(view.pane==="detail")+'">Подробнее</button></div><div class="tes-inventory-main trade-columns"><nav class="tes-categories trade-categories" aria-label="Категории продавца и игрока">'+categoryMenu("buy")+categoryMenu("sell")+'</nav><div class="tes-item-list trade-list" aria-label="Предметы для торговли"><div class="trade-tools"><input id="market-search" type="search" aria-label="Поиск предметов" placeholder="Поиск предметов" autocomplete="off" value="'+esc(view.query||"")+'"><select id="trade-sort" aria-label="Сортировка"><option value="name">Название</option>'+[["price","Цена"],["weight","Вес"]].map(([id,n])=>'<option value="'+id+'" '+(view.sort===id?"selected":"")+'>'+n+'</option>').join("")+'</select></div><small class="trade-count">'+title+' · '+s.filtered.length+' предметов</small>'+ (visible.length?visible.map(row=>'<button type="button" class="tes-item '+(row===r?"selected":"")+'" data-do="trade-select:'+row.g.id+'" aria-pressed="'+(row===r)+'"><span class="tes-marker">'+(mode==="sell"&&hero.equipped?.[equipment[row.g.id]?.slot]===row.g.id?"◇":"")+'</span><span class="tes-item-name">'+esc(row.g.name)+'</span><small class="tes-item-count">×'+(mode==="buy"?row.stock.count:row.owned)+'</small><small class="trade-row-price">'+row.price+'</small></button>').join(""):'<p class="tes-empty">Предметы не найдены.</p>')+'<div class="trade-pages">'+(s.page>0?btn("‹","trade-page:"+(s.page-1)):"<span></span>")+'<span>'+ (s.page+1)+' / '+s.pages+'</span>'+(s.page+1<s.pages?btn("›","trade-page:"+(s.page+1)):"<span></span>")+'</div></div><section class="tes-preview trade-preview" aria-live="polite">'+(g?'<div class="tes-model">'+itemArt(g.id)+'</div><div class="tes-description"><i class="corner tl"></i><i class="corner tr"></i><i class="corner bl"></i><i class="corner br"></i><small>'+esc(tradeCategories[typeOf(g)]+" · "+rarityLabels[itemRarity(g)])+(localSpecialty(g,place)?" · Местный товар":"")+'</small><h2>'+esc(g.name)+'</h2><div class="tes-stats">'+stats.map(([n,v])=>'<span>'+n+' <b>'+v+'</b></span>').join("")+'</div>'+(effectText?'<p>'+esc(effectText)+'</p>':"")+(compare!==null?'<p>Сравнение с надетым: '+(compare>0?"+":"")+compare+'</p>':"")+(state&&(state.rank||state.enchantment)?'<p>'+esc([upgradeNames[state.rank],enchantmentById(state.enchantment)?.name,"Личный предмет"].filter(Boolean).join(" · "))+'</p>':"")+'<p>В сумке: '+r.owned+' · Свободно: '+r.free+' · На складе: '+r.stock.count+'</p>'+(r.stock.delivered?'<p>Поставка сегодня: +'+r.stock.delivered+'</p>':"")+'<div class="trade-quantity"><label for="trade-quantity">Количество</label><select id="trade-quantity">'+Array.from({length:20},(_,i)=>i+1).map(n=>'<option value="'+n+'" '+(quantity===n?"selected":"")+'>'+n+'</option>').join("")+'</select><b>'+r.price*quantity+' септ.</b></div><p class="trade-reason">'+esc(disabled||"Доступно для "+(mode==="buy"?"покупки":"продажи"))+'</p></div>':'<div class="tes-model"><span class="tes-empty-symbol">◇</span></div><div class="tes-description"><h2>Нет предметов</h2><p>Выбери другую категорию.</p></div>')+'</section></div><footer class="tes-bottom trade-footer"><div class="tes-actions">'+action+'<button data-do="close"><kbd>Esc</kbd>Выйти</button></div><div class="tes-totals"><span>Защита <b>'+armorRating(hero)+'</b></span><span>Вес <b>'+fmt(totalWeight(hero))+'</b></span><span>Золото <b>'+hero.gold+'</b></span><span>Золото торговца <b>'+(Number.isFinite(cash)?cash:"—")+'</b></span></div></footer></div>';
}
