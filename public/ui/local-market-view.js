import {localMarketItems,localMarketQuote,localMarketAccess} from "../local-market.js";
import {localProfile} from "../location-development.js";
import {npcsAt} from "../npcs.js";
export function localMarketMarkup(hero,place,now,esc,btn){
 const p=localProfile(place);if(!p?.localMarket)return "<p>Местной лавки нет.</p>";
 const open=localMarketAccess(hero,place,now),seller=npcsAt(place).find(n=>n.role==="merchant");
 return '<section class="local-dossier"><header><small>МЕСТНАЯ ТОРГОВЛЯ · 08:00–18:00</small><h3>'+esc(seller?.name||p.place.name)+'</h3><p>Золото: '+esc(hero?.gold??0)+' · Личные дневные лимиты</p></header>'+
 (!open?'<p>Подойди к прилавку в хозяйственном доме в часы работы.</p>':"")+
 localMarketItems(place).map(g=>{const q=localMarketQuote(hero,place,g.id,now);return '<div class="local-row"><div><b>'+esc(g.name)+'</b><small>Купить '+q.buy+' · продать '+q.sell+' · запас '+q.stock+' · принимается '+q.demand+' · в сумке '+q.owned+'</small></div><div class="dlg-actions">'+(open&&q.stock&&hero.gold>=q.buy?btn("Купить","site-trade:"+place+":"+g.id+":buy"):"")+(open&&q.demand&&q.owned?btn("Продать","site-trade:"+place+":"+g.id+":sell"):"")+'</div></div>';}).join("")+
 '<div class="dlg-actions">'+btn("Вернуться","close")+'</div></section>';
}
