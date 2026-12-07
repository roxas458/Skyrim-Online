import {followers,followerRecord,activeFollower,followerLoad,canRecruit,followerNear,followerPosition,followerQuestReady,followerQuestTarget} from "../followers.js";
import {city,goods,currentLocation,nearbyLocation} from "../world.js";
import {buildingById} from "../interiors.js";
import {availableCount} from "../settlements.js";
import {worldDay} from "../npcs.js";
const key=(type,id,item,n)=>"follower-"+type+":"+id+(item?":"+item+":"+n:"");
export function followerDirectory(h,now,esc,btn){
 const c=activeFollower(h),near=c&&followerNear(h,now);
 let html='<section class="follower-panel"><header class="follower-header"><small>ПУТЕШЕСТВУЙ ВМЕСТЕ</small><h3>Спутники Скайрима</h3><p>Один личный спутник · пять авторских персонажей</p></header>';
 if(c){
  const r=followerRecord(h,c.id),load=followerLoad(h,c.id),p=followerPosition(h,now),where=p?.building?buildingById(p.building)?.name:p?nearbyLocation(p.position)?.name||"Дорога":null;
  html+='<article class="follower-current"><div class="follower-name"><i aria-hidden="true">◇</i><div><h3>'+esc(c.name)+'</h3><p>'+esc(c.role)+' · '+(h.follower.mode==="wait"?"Ожидает":"Следует за тобой")+'</p></div></div><p>'+esc(c.bio)+'</p><div class="follower-stats"><div><small>Доверие</small><b>'+r.trust+'/20</b><progress value="'+r.trust+'" max="20"></progress></div><div><small>Сумка</small><b>'+load+'/'+c.capacity+'</b><progress value="'+load+'" max="'+c.capacity+'"></progress></div></div><p>Местоположение: '+esc(where||"Недоступно")+'</p><p>Интересы: '+esc(c.interests)+'</p><div class="dlg-actions">'+(near?btn(h.follower.mode==="wait"?"Следуй за мной":"Подожди здесь",key(h.follower.mode==="wait"?"follow":"wait",c.id),"btn")+(r.lastTalkDay!==worldDay(now)?btn("Поговорить о путешествии",key("talk",c.id)):""):"<p>Для команд и обмена остановись рядом со спутником.</p>")+btn("Отправить домой",key("dismiss",c.id))+'</div><p class="subtle">Вещи в сумке не исчезнут: вновь пригласи этого спутника в его родном городе.</p></article>';
  html+='<article class="follower-quest"><small>ЛИЧНОЕ ПОРУЧЕНИЕ</small><h3>'+esc(c.quest.title)+'</h3><p>'+esc(c.quest.text)+'</p><p>Цель: '+esc(followerQuestTarget(c)||c.quest.title)+'</p><p>Награда: '+c.quest.gold+' септимов · '+c.quest.xp+' опыта · +5 доверия</p>'+(r.quest==="done"?'<b>Выполнено</b>':followerQuestReady(h,c,now)?btn("Завершить поручение",key("quest",c.id),"btn"):'<p class="subtle">Выполни цель вместе со спутником.</p>')+'</article>';
  const items=goods.filter(g=>r.inventory[g.id]>0);
  html+='<article class="follower-bag"><h3>Сумка спутника</h3>'+(items.map(g=>'<div class="follower-item"><span>'+esc(g.name)+' × '+r.inventory[g.id]+'</span>'+(near?btn("Забрать 1",key("take",c.id,g.id,1))+(r.inventory[g.id]>=5?btn("Забрать 5",key("take",c.id,g.id,5)):""):"")+'</div>').join("")||'<p class="subtle">Сумка пуста.</p>')+'</article>';
  if(near&&load<c.capacity){
   const give=goods.filter(g=>availableCount(h,g.id)>0);
   html+='<article class="follower-bag"><h3>Передать предметы</h3><p class="subtle">Защищённые, экипированные и заёмные экземпляры недоступны.</p><div class="follower-item-list">'+(give.map(g=>'<div class="follower-item"><span>'+esc(g.name)+' × '+availableCount(h,g.id)+'</span>'+btn("Передать 1",key("give",c.id,g.id,1))+(availableCount(h,g.id)>=5&&c.capacity-load>=5?btn("Передать 5",key("give",c.id,g.id,5)):"")+'</div>').join("")||'<p class="subtle">Нет свободных предметов.</p>')+'</div></article>';
  }
 }
 html+='<h3>Путешественники</h3>'+followers.map(g=>{const r=followerRecord(h,g.id);return '<article class="follower-card"><div class="follower-name"><i aria-hidden="true">◇</i><div><b>'+esc(g.name)+'</b><small>'+esc(g.role)+' · '+esc(city(g.home).name)+'</small><small>Сумка: '+followerLoad(h,g.id)+'/'+g.capacity+(r?' · Доверие '+r.trust:"")+'</small></div></div><p>'+esc(g.bio)+'</p><div class="dlg-actions">'+(c?.id===g.id?'<small>Твой спутник</small>':canRecruit(h,g,now)?btn("Пригласить в путешествие",key("recruit",g.id),"btn"):btn("Место встречи","locate:"+g.home))+'</div></article>';}).join("");
 return html+'<p class="subtle">Спутники — личные участники приключения, не замена жителям с обычными расписаниями.</p></section>';
}
export function localFollowers(h,now,esc,btn){
 const p=currentLocation(h),list=followers.filter(c=>c.home===p?.id);if(!list.length)return "";
 return '<section class="follower-local"><h3>Спутники в городе</h3>'+list.map(c=>'<div class="row"><span>'+esc(c.name)+' · '+esc(c.role)+'</span>'+btn("Спутники","followers-directory")+'</div>').join("")+'</section>';
}
