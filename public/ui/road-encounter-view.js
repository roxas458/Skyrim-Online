import {worldEncounters,encounterById,nearRoadEncounter,encounterRecord,recentEncounters} from "../road-encounters.js";
import {campConversation} from "../wilderness-encounters.js";
import {goods,distance,worldPosition} from "../world.js";
import {availableCount} from "../settlements.js";
const itemName=id=>goods.find(g=>g.id===id)?.name||id;
const timeLeft=(end,now)=>Math.max(0,Math.ceil((end-now)/1000));
function status(h,e,shared,now){
 const own=encounterRecord(h,e.id),s=shared.find(x=>x.id===e.id);
 if(own?.status==="done"||s?.claimed)return "Завершено";
 if(s?.contributed)return s.count>=s.goal?"Награда доступна":"Вклад принят";
 if(s&&s.count>=s.goal)return "Цель достигнута";
 return nearRoadEncounter(h,e,now)?"Рядом":"Доступно";
}
export function encounterDirectory(h,shared,now,esc,btn){
 const events=worldEncounters(now),p=worldPosition(h,now);
 const sorted=events.sort((a,b)=>distance(a.position,p)-distance(b.position,p)||a.id.localeCompare(b.id));
 return '<section class="road-encounter-panel"><header><small>ОТКРЫТЫЙ МИР СКАЙРИМА</small><h3>Встречи и события</h3><p>Обновление через <span data-road-until="'+Math.min(...events.map(e=>e.end))+'">'+timeLeft(events[0]?.end,now)+'</span> сек. · '+events.length+' активных встреч</p></header><div class="road-encounter-list">'+sorted.map(e=>{const s=shared.find(x=>x.id===e.id);return '<article><i aria-hidden="true">'+e.symbol+'</i><div><b>'+esc(e.title)+'</b><small>'+esc(e.regionName)+' · '+esc(e.routeName)+'</small><small>'+esc(status(h,e,shared,now))+(e.shared?' · '+(s?.count||0)+'/'+e.goal+' участников':"")+'</small></div>'+btn("Подробнее","road-event:"+e.id)+'</article>';}).join("")+'</div><h3>Дорожный дневник</h3>'+ (recentEncounters(h).map(r=>'<div class="row"><span>'+esc(r.title)+'</span><small>'+ (r.status==="done"?"Завершено":r.end<=now?"Истекло":"Вклад внесён")+'</small></div>').join("")||'<p class="subtle">Здесь будут записаны твои встречи.</p>')+'</section>';
}
export function encounterMarkup(h,e,shared,now,esc,btn){
 if(!e)return '<p>Эта встреча завершилась.</p>'+btn("Все встречи","road-encounters");
 const s=shared.find(x=>x.id===e.id),own=encounterRecord(h,e.id),near=nearRoadEncounter(h,e,now)&&!h.journey,done=own?.status==="done"||s?.claimed;
 let info="",controls=btn("Показать на карте","road-event-focus:"+e.id);
 if(h.journey&&nearRoadEncounter(h,e,now))controls+=btn("Остановиться","road-event-stop:"+e.id);
 if(!h.interior&&!h.journey&&!near)controls+=btn("Подойти","road-event-walk:"+e.id,"btn");
 if(e.shared){
  const count=s?.count||0,contributed=s?.contributed||own?.status==="contributed";
  info='<p>Общая цель: '+count+'/'+e.goal+' участников</p><progress value="'+count+'" max="'+e.goal+'"></progress><p>Вклад: '+esc(itemName(e.item))+' × '+e.quantity+' · В сумке: '+availableCount(h,e.item)+'</p><p>Награда каждому участнику: '+e.gold+' септимов, '+e.xp+' опыта. Получи её до окончания события.</p>';
  if(near&&!done&&contributed&&count>=e.goal)controls+=btn("Получить награду","road-event-claim:"+e.id,"btn");
  else if(near&&!done&&!contributed&&count<e.goal&&availableCount(h,e.item)>=e.quantity)controls+=btn("Внести вклад","road-event-contribute:"+e.id,"btn");
 }else{
  info=e.offer?'<p>'+esc(itemName(e.offer.item))+' × '+e.offer.quantity+' · '+e.offer.price+' септимов</p><p>Твои септимы: '+h.gold+'</p>':'<p>Награда: '+e.gold+' септимов · '+e.xp+' опыта'+(e.item?' · '+esc(itemName(e.item)):"")+'</p>';
  if(near&&!done&&(!e.offer||h.gold>=e.offer.price))controls+=btn(e.action,"road-event-act:"+e.id,"btn");
 }
 return '<section class="road-encounter-panel"><header><div class="road-event-emblem">'+e.symbol+'</div><small>'+esc(e.regionName)+' · '+esc(e.shared?"ОБЩЕЕ СОБЫТИЕ":e.wilderness?"ВСТРЕЧА В ОТКРЫТОМ МИРЕ":"ДОРОЖНАЯ ВСТРЕЧА")+'</small><h3>'+esc(e.title)+'</h3><p>'+esc(e.routeName)+'</p></header><blockquote>'+esc(e.text)+'</blockquote>'+info+(e.participants?'<div class="npc-life-panel"><h4>Разговор у очага</h4>'+ (campConversation(e,now)?.conversation.lines||[]).map(l=>'<p><b>'+esc(l.name)+'</b>: '+esc(l.text)+'</p>').join('')+'</div>':'')+'<p>Статус: '+esc(status(h,e,shared,now))+' · Осталось <span data-road-until="'+e.end+'">'+timeLeft(e.end,now)+'</span> сек.</p><div class="dlg-actions">'+controls+btn("Все встречи","road-encounters")+'</div></section>';
}
export function createRoadEncounterMap({layer,hero,now,shared,visible}){
 let last=0;
 function render(){const t=now();if(Date.now()-last<250)return;last=Date.now();
 const h=hero(),events=visible()&&h&&!h.interior?worldEncounters(t):[],ids=new Set(events.map(e=>e.id));
 for(const node of [...layer.children])if(!ids.has(node.dataset.event))node.remove();
 for(const e of events){let node=[...layer.children].find(n=>n.dataset.event===e.id);
 if(!node){node=document.createElement("button");node.type="button";node.className="road-event-pin";node.dataset.event=e.id;node.dataset.do="road-event:"+e.id;node.textContent=e.symbol;node.title=e.title;node.setAttribute("aria-label",e.title);layer.append(node);}
 node.style.left=e.position.x+"%";node.style.top=e.position.y+"%";node.classList.toggle("shared",!!e.shared);node.classList.toggle("wilderness",!!e.wilderness);node.classList.toggle("near",nearRoadEncounter(h,e,t));node.classList.toggle("finished",encounterRecord(h,e.id)?.status==="done"||(shared().find(s=>s.id===e.id)?.claimed??false));
 }
 }
 return {render};
}
