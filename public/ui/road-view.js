import {cities,worldPosition,currentLocation,formatTravel,location} from "../world.js";
import {roadGraph,roadJunctions,planRoadTrip,roadSeconds,carriageQuote,carriageStops,CARRIAGE_SPEED} from "../roads.js";
import {routeDistance,routeLength} from "../route-geometry.js";
const pointsText=points=>points.map(p=>p.x+","+p.y).join(" ");
export function roadLayerMarkup(){
 const {edges}=roadGraph();
 return '<svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">'+edges.map(e=>'<polyline class="road-edge-shadow" points="'+pointsText(e.points)+'"/><polyline class="road-edge" points="'+pointsText(e.points)+'"/>').join("")+'</svg>'+roadJunctions.map(p=>'<button class="road-sign" type="button" style="left:'+p.x+'%;top:'+p.y+'%" data-do="road-sign:'+p.id+'" title="'+p.name+'" aria-label="'+p.name+'">⟡</button>').join("");
}
export function routeDetails(from,to,race,esc,planned=null){
 const p=planned??planRoadTrip(from,to);if(!p)return "";
 return '<div class="road-route-summary"><small>Маршрут по дорогам · '+p.length.toFixed(1)+' ед. карты</small><p>'+esc(p.ids.map(id=>roadGraph().nodes.get(id).name).join(" → "))+'</p><b>'+esc(formatTravel(roadSeconds(p.length,race)))+'</b></div>';
}
export function carriageMarkup(hero,time,esc,btn){
 const from=currentLocation(hero);
 if(!from||!carriageStops.includes(from.id))return '<p>Извозчики ждут у Вайтрана, Солитьюда, Маркарта, Виндхельма и Рифтена.</p>'+carriageStops.map(id=>btn(location(id).name,"locate:"+id)).join("");
 return '<div class="road-carriage-intro"><div class="kicker">Городская стоянка</div><h3>'+esc(from.name)+'</h3><p>«Куда путь держишь? Могу отвезти тебя в другой город».</p><div class="row"><span>Твои септимы</span><b>'+hero.gold+'</b></div></div><div class="road-carriage-list">'+cities.filter(c=>c.id!==from.id).map(c=>{
 const q=carriageQuote(from.id,c.id),origin=worldPosition(hero,time),seconds=Math.ceil(routeLength([origin,...q.points])/CARRIAGE_SPEED);
 return '<article><div><b>'+esc(c.name)+'</b><small>'+esc(formatTravel(seconds))+' · '+q.price+' септ.</small><small>'+esc(q.ids.map(id=>roadGraph().nodes.get(id).name).join(" → "))+'</small></div>'+(hero.gold>=q.price?btn("Поехать","carriage-ride:"+c.id):'<button disabled>Не хватает септимов</button>')+'</article>';
 }).join("")+'</div><p class="subtle">Поездка идёт в реальном времени по дорогам. Остановиться можно в пути; плата не возвращается. Повозки нанимаются только на пяти основных стоянках.</p>'+btn("Вернуться в город","city");
}
export function signpostMarkup(id,hero,time,esc,btn){
 const g=roadGraph(),p=roadJunctions.find(p=>p.id===id);if(!p)return null;
 const from=hero?worldPosition(hero,time):null,near=from&&routeDistance(from,p)<=.05;
 return '<div class="road-carriage-intro"><div class="kicker">Дорожный указатель</div><h3>'+esc(p.name)+'</h3><p>Куда ведут дороги:</p></div>'+g.adj.get(id).map(e=>'<div class="row"><span>'+esc(g.nodes.get(e.to).name)+'</span><b>'+e.length.toFixed(1)+' ед.</b></div>').join("")+(hero&&!near?routeDetails(from,p,hero.race,esc)+btn("Идти к перекрёстку","road-go:"+id,"btn"):"")+'<div class="dlg-actions">'+btn("На карте","road-focus:"+id)+btn("Закрыть","close")+'</div>';
}
