import {eventAt,activeEvents,eventStatus,recentEventTasks,eventById} from "../world-events.js";
import {currentLocation,location,goods,formatTravel} from "../world.js";
import {availableCount} from "../settlements.js";
import {caravans,caravanMotion} from "../caravans.js";
import {calendarAt} from "../world-calendar.js";
import {dragonNewsMarkup} from "./dragon-view.js";
const goodsById=new Map(goods.map(g=>[g.id,g]));
const categoryNames={food:"Продовольствие",materials:"Материалы",ingredients:"Ингредиенты"};
function effects(e,esc){
 return [...Object.entries(e.supply).map(([k,v])=>[categoryNames[k],"Производство "+Math.round(v*100)+"%"]),...Object.entries(e.demand).map(([k,v])=>[categoryNames[k],"Доп. спрос +"+v+" ед. за сутки"])].map(([k,v])=>'<div class="row"><small>'+esc(k)+'</small><b>'+esc(v)+'</b></div>').join("");
}
export function eventCard(e,hero,time,esc,btn){
 const local=hero&&!hero.journey&&currentLocation(hero)?.id===e.place,status=eventStatus(hero,e),item=goodsById.get(e.item),enough=hero&&availableCount(hero,e.item)>=e.quantity;
 const action=status==="done"?'<p class="event-complete">Поручение выполнено</p>':!local?btn("К поселению","locate:"+e.place):status==="available"?btn("Предложить помощь","event-accept:"+e.id,"btn"):enough?btn("Передать припасы","event-deliver:"+e.id,"btn"):'<p class="subtle">Собери необходимые припасы.</p>';
 return '<article class="event-card" data-event-type="'+esc(e.type)+'"><div class="kicker">'+esc(location(e.place).name)+' · '+esc(calendarAt(e.start).date)+'</div><h3>'+esc(e.title)+'</h3><p>'+esc(e.news)+'</p><div class="event-time">До завершения: '+esc(formatTravel((e.end-time)/1000))+'</div>'+effects(e,esc)+'<div class="event-request"><small>Просьба жителей</small><b>'+esc(item?.name||e.item)+' × '+e.quantity+'</b><span>'+e.gold+' септимов · '+e.xp+' опыта'+(hero?' · В сумке '+availableCount(hero,e.item):"")+'</span></div><div class="dlg-actions">'+action+'</div></article>';
}
export function localEventsPanel(place,hero,time,esc,btn){
 const e=eventAt(place,time);
 return '<h3>Местные новости</h3>'+(e?eventCard(e,hero,time,esc,btn):'<p>Сегодня в поселении спокойно. У жителей обычные заботы.</p>')+dragonNewsMarkup(place,time,esc,btn)+btn("Хроники Скайрима","world-events");
}
export function eventJournal(hero,time,esc,btn){
 const tasks=recentEventTasks(hero,time);
 return '<h3>Ситуативные поручения</h3>'+(tasks.length?tasks.map(t=>'<div class="row"><span>'+esc(t.title)+' · '+esc(location(t.place).name)+'</span><b>'+ (t.status==="done"?"Выполнено":"Активно")+'</b>'+btn("Сведения","events:"+t.place)+'</div>').join(""):"<p>Нет текущих поручений жителей.</p>")+btn("Новости поселений","world-events");
}
export function eventDialog(key,{hero,now,esc,btn,shell,notify}){
 const time=now(),place=key.startsWith("events:")?key.slice(7):null;
 if(place&&!location(place))return notify("Поселение не найдено.",true);
 const events=place?[eventAt(place,time)].filter(Boolean):activeEvents(time);
 const delays=caravans.map(c=>({c,m:caravanMotion(c,time)})).filter(({c,m})=>m.delayed&&(!place||c.to===place||c.from===place));
 const roads=delays.length?'<h3>Вести с дорог</h3>'+delays.map(({c,m})=>'<div class="row"><span>'+esc(c.name)+' · задержка в пути</span>'+btn("Караван","caravan:"+c.id)+'</div>').join(""):"";
 shell(place?"Новости · "+location(place).name:"Хроники Скайрима",'<div class="event-heading"><div class="kicker">'+esc(calendarAt(time).date)+'</div><p>Вести с рыночных площадей, из таверн и от путников.</p></div>'+(events.length?events.map(e=>eventCard(e,hero,time,esc,btn)).join(""):"<p>Пока нет новых событий.</p>")+dragonNewsMarkup(place,time,esc,btn)+roads+'<div class="dlg-actions">'+btn("Обновить",key)+(place?btn("Все новости","world-events"):"")+btn("Закрыть","close")+'</div>',"Живой мир");
}
