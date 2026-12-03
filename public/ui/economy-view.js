import {goods} from "../world.js";
import {productionChains} from "../data/production.js";
import {stockState,stockKey,economyDay} from "../economy.js";
const names=new Map(goods.map(g=>[g.id,g.name]));
export function warehousePanel(place,market,time,esc){
 if(!market||market.place!==place||market.day!==economyDay(time)||!market.flow)return '<h3>Экономика</h3><p class="subtle">Подробный склад доступен после прибытия в город. Деревни поставляют ресурсы через караваны.</p>';
 const f=market.flow,metrics=[["Производство",f.produced],["Потребление",f.consumed],["Из них расходы семей",f.householdConsumed||0],["Поставки",f.delivered],["Переработка",f.processed],["Дефицитные позиции",f.shortages]];
 const marketShop={id:"market",type:"general"},deltas=market.deltas||{};
 const shortages=goods.map(g=>({g,s:stockState(place,marketShop,g,time,deltas[stockKey("market",g.id)]||0)})).filter(({s})=>s.count<s.base*.35).sort((a,b)=>a.s.count-b.s.count).slice(0,8);
 return '<h3>Постоянный склад</h3><p class="subtle">Итоги последнего обработанного игрового дня. Остатки сохраняются.</p><div class="settlement-metrics">'+metrics.map(([label,value])=>'<div><small>'+label+'</small><b>'+Number(value||0)+'</b></div>').join("")+'</div><h3>Производственные цепочки</h3>'+productionChains.map(c=>'<div class="row"><span>'+esc(c.name)+'</span><small>'+esc(Object.entries(c.input).map(([id,n])=>names.get(id)+" × "+n).join(" + ")+" → "+names.get(c.output)+" × "+c.quantity)+'</small></div>').join("")+'<h3>Дефицит на рынке</h3>'+(shortages.length?shortages.map(({g,s})=>'<div class="row"><span>'+esc(g.name)+'</span><b class="service-closed">'+s.count+'</b></div>').join(""):"<p>Критического дефицита на городском рынке нет.</p>");
}
