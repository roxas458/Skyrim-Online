import {caravans,caravanById,caravanMotion,cargoManifest,settlementCaravans} from "../caravans.js";
import {location,formatTravel} from "../world.js";
const nextLabel={home:"До отправления",outbound:"До доставки",unloading:"До обратного пути",return:"До возвращения"};
const cargoTotal=c=>Object.values(c.cargo).reduce((a,b)=>a+b,0);
export function caravanRows(entries,esc,btn){
 return entries.length?entries.map(({caravan:c,motion:m,delivered})=>'<div class="caravan-row"><div><b>'+esc(c.name)+'</b><small>'+esc(location(m.from).name+' → '+location(m.to).name)+'</small><small>'+esc(m.activity)+' · '+esc(formatTravel(m.nextIn/1000))+'</small>'+(delivered?'<small class="service-open">Сегодня доставлено: '+cargoTotal(c)+' ед.</small>':"")+'</div>'+btn("Сведения","caravan:"+c.id)+'</div>').join(""):"<p>Прямых поставок пока нет.</p>";
}
export function settlementTradeRows(place,now,esc,btn){
 return '<h3>Торговые караваны</h3>'+caravanRows(settlementCaravans(place,now),esc,btn)+'<div class="dlg-actions">'+btn("Все караваны","caravan-directory")+'</div>';
}
export function caravanDialog(key,{now,esc,btn,shell,notify}){
 const time=now();
 if(key==="caravan-directory"){
  const entries=caravans.map(caravan=>({caravan,motion:caravanMotion(caravan,time)}));
  shell("Торговые караваны",'<p>На дорогах: '+entries.filter(e=>e.motion.moving).length+' из '+entries.length+'</p>'+caravanRows(entries,esc,btn)+'<div class="dlg-actions">'+btn("Обновить","caravan-directory")+btn("Закрыть","close")+'</div>',"Торговля Скайрима");return;
 }
 const c=caravanById(key.slice(8));if(!c)return notify("Караван не найден.",true);
 const m=caravanMotion(c,time),route=m.stage==="return"?[...c.route].reverse():c.route;
 const manifest=cargoManifest(c).map(g=>'<div class="row"><span>'+esc(g.name)+'</span><b>'+g.quantity+' ед.</b></div>').join("");
 shell(c.name,'<div class="caravan-detail"><div class="kicker">'+esc(m.activity)+'</div><h3>'+esc(location(m.from).name)+' → '+esc(location(m.to).name)+'</h3><p>'+esc(route.map(id=>location(id).name).join(" · "))+'</p><div class="row"><span>'+nextLabel[m.stage]+'</span><b>'+esc(formatTravel(m.nextIn/1000))+'</b></div></div><h3>'+(m.loaded?"Груз к доставке":"Груз последней поставки")+' · '+cargoTotal(c)+' ед.</h3>'+manifest+'<p class="subtle">Поставка пополняет городской рынок в день прибытия. Остаток переходит на следующие дни. Обратный путь без груза.</p><div class="dlg-actions">'+btn("Найти на карте","caravan-locate:"+c.id,"btn")+btn("Рынок назначения","settlement:"+c.to)+btn("Обновить","caravan:"+c.id)+btn("Все караваны","caravan-directory")+'</div>',"Торговый обоз");
}
