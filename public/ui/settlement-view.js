import {publicLifeMarkup} from "./settlement-life-view.js";
import {provincePanel} from "./province-view.js";
import {regionalPresenceMarkup} from "./war-presence-view.js";
import {legendLocalPanel} from "./dragonborn-reports-view.js";
import {sideRumorPanel} from "./side-story-view.js";
import {provinceCondition} from "../provinces.js";
import {provinceHold} from "../civil-war.js";
import {settlementSummary} from "../economy.js";
import {communityLifeMarkup} from "./community-view.js";
import {currentLocation} from "../world.js";
import {settlementTradeRows} from "./caravan-view.js";
import {warehousePanel} from "./economy-view.js";
import {populationSummary} from "./population-view.js";
import {householdSummary} from "./household-view.js";
import {regionalPanel} from "./world-simulation-view.js";
import {localEventsPanel} from "./event-view.js";
import {dailyLifeMarkup} from "./npc-life-view.js";
import {regionalWildlifeMarkup} from "./regional-wildlife-view.js";
export const hoursText=s=>s.open===0&&s.close===24?"Круглосуточно":String(s.open).padStart(2,"0")+":00–"+String(s.close).padStart(2,"0")+":00";
export function settlementDialog(id,{hero,now,esc,btn,shell,notify,market,life=null,civilWar=null}){
 const time=life?.now??now(),s=life?.summary||settlementSummary(id,time);if(!s)return notify("Нет сведений о поселении.",true);
 const there=currentLocation(hero)?.id===id;
 const rows=s.shops.map(shop=>'<div class="settlement-service"><div><b>'+esc(shop.name)+'</b><small>'+esc(hoursText(shop))+'</small></div><span class="'+(shop.available?"service-open":"service-closed")+'">'+(shop.available?"Открыто":"Закрыто")+'</span>'+(there&&shop.available?btn("Посетить","shop-"+shop.id):"")+'</div>').join("");
 shell(s.name,'<div class="settlement-clock"><span>Местное время</span><strong>'+String(s.hour).padStart(2,"0")+':00</strong></div>'+regionalPanel(id,time,esc)+localEventsPanel(id,hero,time,esc,btn)+sideRumorPanel(hero,id,time,esc,btn)+legendLocalPanel(id,time,esc)+communityLifeMarkup(life,esc,btn)+publicLifeMarkup(s.publicLife,esc,btn)+dailyLifeMarkup(s.dailyLife,esc,btn)+regionalWildlifeMarkup(provinceHold(id),time,esc,btn)+provincePanel(life?.province||provinceCondition(civilWar,id),id,esc,btn)+regionalPresenceMarkup(civilWar,provinceHold(id),esc,btn)+'<h3>'+esc(s.industry)+'</h3><div class="settlement-metrics"><div><small>Сейчас в поселении</small><b>'+s.total+'</b></div><div><small>На работе</small><b>'+s.working+'</b></div><div><small>В пути</small><b>'+s.moving+'</b></div><div><small>Отдыхают дома</small><b>'+s.resting+'</b></div><div><small>Гости</small><b>'+s.guests+'</b></div><div><small>Жители в отъезде</small><b>'+s.away+'</b></div></div><div class="row"><span>Местное производство</span><b>'+esc(s.production)+'</b></div><div class="row"><span>Повышенный спрос</span><b>'+esc(s.demand)+'</b></div><h3>Заведения</h3>'+(rows||'<p>Местные жители заняты хозяйством. Торговые услуги доступны в столицах.</p>')+populationSummary(s,esc)+householdSummary(id,s,esc,btn)+warehousePanel(id,market,now(),esc)+settlementTradeRows(id,now(),esc,btn)+'<p class="subtle">Остатки сохраняются между днями. Производство, потребление, поставки и торговля влияют на цены.</p><div class="dlg-actions">'+(there?btn("Жители","npc-list","btn")+btn("Здания","buildings:"+id):"")+btn("Дела поселения","development:"+id)+btn("Все поселения","settlements-directory")+btn("Обновить","settlement:"+id)+btn("На карте","locate:"+id)+'</div>',"Жизнь поселения");
}
