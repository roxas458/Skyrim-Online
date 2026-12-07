import {sideStories} from "../data/side-stories.js";
import {sideStoryRows,sideStoryStatus,sideRumor} from "../side-stories.js";
import {cities,location} from "../world.js";
import {npcById} from "../npcs.js";
const names={all:"Все",available:"Доступно",active:"Выполняется",done:"Завершено",locked:"Закрыто"};
export function sideStoryDirectory(h,hold,status,esc,btn){
 hold=cities.some(c=>c.id===hold)?hold:"all";status=Object.hasOwn(names,status)?status:"all";
 const rows=sideStoryRows(h,hold,status),done=sideStoryRows(h,"all","done").length;
 const button=(label,k,on)=>'<button type="button" class="'+(on?"chosen":"outline")+'" aria-pressed="'+on+'" data-do="'+esc(k)+'">'+esc(label)+'</button>';
 return '<section class="story-panel side-stories"><header class="story-banner"><small>МЕСТНЫЕ ПРЕДАНИЯ</small><h3>Истории владений</h3><p>Завершено '+done+' / '+sideStories.length+'</p></header><div class="side-filters">'+[["all","Все владения"],...cities.map(c=>[c.id,c.hold])].map(([id,n])=>button(n,"side-stories:"+id+":"+status,id===hold)).join("")+'</div><div class="side-filters">'+Object.entries(names).map(([id,n])=>button(n,"side-stories:"+hold+":"+id,id===status)).join("")+'</div>'+rows.map(q=>{const state=sideStoryStatus(h,q),n=npcById(q.first.npc);return '<article class="story-entry"><div><b>'+esc(q.title)+'</b><small>'+esc(location(n.place).name)+' · '+esc(names[state])+'</small><p>'+esc(state==="locked"?"Сначала заверши предыдущую местную историю.":q.rumor)+'</p></div>'+(state==="locked"?"":btn("История","story-info:"+q.id))+'</article>';}).join("")+(rows.length?"":"<p>В этой категории нет историй.</p>")+btn("Все задания","story-directory")+'</section>';
}
export function sideRumorPanel(h,place,now,esc,btn){
 const q=sideRumor(h,place,now);return q?'<section class="side-rumor"><small>МЕСТНЫЙ СЛУХ · ОБНОВЛЯЕТСЯ КАЖДЫЕ ИГРОВЫЕ СУТКИ</small><p>'+esc(q.rumor)+'</p>'+btn("Узнать больше","story-info:"+q.id)+'</section>':"";
}
