import {factionOverview} from "../faction-life.js";
import {wildernessEncounters} from "../wilderness-encounters.js";
import {inhabitedLocations,localRooms} from "../location-development.js";
import {civicState,regionalNews} from "../civic-world.js";
import {cities,location} from "../world.js";
import {calendarAt} from "../world-calendar.js";
import {regionalClimate,seasonalEconomy} from "../regional-weather.js";
import {npcs} from "../npcs.js";
import {npcMotion} from "../npc-movement.js";
import {households} from "../households.js";
import {caravans,caravanMotion} from "../caravans.js";
import {economyProfiles} from "../data/settlement-economy.js";
import {eventAt,activeEvents} from "../world-events.js";
import {prosperityName} from "../development.js";
const timeText=n=>String(n).padStart(2,"0")+":00";
export const temperatureText=t=>(t>0?"+":"")+t+" °C";
export function regionalPanel(place,time,esc){
 const weather=regionalClimate(time,place),date=calendarAt(time),f=seasonalEconomy(place,time);
 return '<div class="world-region-card"><small>'+esc(weather.regionName)+' · '+esc(date.season)+'</small><div class="world-region-weather"><strong>'+esc(temperatureText(weather.temperature))+'</strong><span>'+esc(weather.weather)+'</span></div><small>Производство пищи: '+Math.round(f.food*100)+'% · ингредиентов: '+Math.round(f.ingredients*100)+'%</small></div>';
}
export function simulationMarkup(data,esc,btn){
 const time=data.now,date=data.calendar||calendarAt(time),rows=new Map((data.economy||[]).map(r=>[r.place,r]));
 const motions=npcs.map(n=>npcMotion(n,time)),onRoad=motions.filter(m=>m.travelling).length,visitors=motions.filter(m=>m.guest).length;
 const social=motions.filter(m=>m.social).length,resting=motions.filter(m=>!m.available&&!m.travelling).length;
 const activeCaravans=caravans.filter(c=>caravanMotion(c,time).moving).length;
 const metric=(label,n)=>'<div><small>'+esc(label)+'</small><b>'+esc(n)+'</b></div>';
 const totals=[["Население",npcs.length],["Участники организаций",npcs.filter(n=>n.guildMember).length],["В штаб-квартирах",factionOverview(time).reduce((sum,g)=>sum+g.present,0)],["Поселения",Object.keys(economyProfiles).length+inhabitedLocations.length],["Новые помещения",localRooms.length],["Домохозяйства",households.length],["Жители в дороге",onRoad],["Гости",visitors],["На встречах",social],["Участники общих занятий",motions.filter(m=>m.civic&&!m.moving&&m.available).length],["На улицах",motions.filter(m=>m.visible&&!m.interior&&!m.travelling).length],["Отдыхают",resting],["Караваны в пути",activeCaravans],["Местные события",activeEvents(time).length],["Дорожные встречи",data.living?.roadCount??0],["Встречи вне дорог",wildernessEncounters(time).length],["NPC на привале",motions.filter(m=>m.camp).length],["Реагируют на окружение",motions.filter(m=>m.behavior).length],["Ищут укрытие",motions.filter(m=>["shelter","night-rest","quiet","caution"].includes(m.behavior?.id)).length],["Общие события",data.living?.sharedComplete??0],["Игроки в мире",data.living?.online??0]];
 return '<div class="world-calendar-card"><div class="kicker">'+esc(date.weekday)+' · '+esc(date.season)+'</div><h3>'+esc(date.date)+'</h3><span>'+timeText(date.hour)+' · '+(date.dayOfYear+1)+' / 360 дней</span><div class="world-year-track"><i style="width:'+((date.dayOfYear+1)/360*100).toFixed(2)+'%"></i></div></div><div class="settlement-metrics">'+totals.map(([k,v])=>metric(k,v)).join("")+'</div><h3>Владения Скайрима</h3><div class="world-region-list">'+cities.map(c=>{
  const count=motions.filter(m=>m.place===c.id).length,row=rows.get(c.id),f=row?.flow,civic=civicState(row?.development?.civic),news=regionalNews(c.id,time,data.living?.progress||[]);
  const stats=f?'<div class="world-flow"><span>Производство <b>'+Number(f.produced||0)+'</b></span><span>Потребление <b>'+Number(f.consumed||0)+'</b></span><span>Дефицит <b>'+Number(f.shortages||0)+'</b></span></div><small class="subtle">'+(row.revision===0?"Начальные запасы · первый суточный расчёт ещё не выполнен":"Последний обработанный игровой день")+'</small>':"<p class=\"subtle\">Нет данных склада.</p>";
  return '<article class="world-region"><h4>'+esc(c.name)+'</h4>'+regionalPanel(c.id,time,esc)+'<div class="row"><span>Жители в городе</span><b>'+count+'</b></div>'+stats+(row?.development?'<p class="subtle">'+esc(prosperityName(row.development.prosperity))+'</p>'+btn("Дела поселения","development:"+c.id):"")+(eventAt(c.id,time)?'<p class="event-region-label">'+esc(eventAt(c.id,time).title)+'</p>'+btn("Новости","events:"+c.id):"")+'<section class="living-news"><h4>Помощь владению</h4><p>Передано припасов: '+civic.supplies+' · завершено общих событий: '+civic.completed+'</p>'+(news.shared?'<p>'+esc(news.shared.title)+' · '+news.shared.count+'/'+news.shared.goal+'</p>'+btn("Дорожное событие","road-event:"+news.shared.id):"")+(news.guilds.length?'<p>Организации: '+esc(news.guilds.map(g=>g.name).join(", "))+'</p>':"")+'</section>'+btn("Жизнь поселения","settlement:"+c.id)+'</article>';
 }).join("")+'</div><p class="subtle">Склады обновляются независимо от присутствия игроков. Календарь использует условные 30-дневные месяцы. Погода определяется приблизительными границами ближайшего владения.</p><div class="dlg-actions">'+btn("Обновить","world-simulation")+btn("Совместная игра","coop-directory")+btn("Все встречи","road-encounters")+btn("Новые локации","location-development")+btn("Закрыть","close")+'</div>';
}
