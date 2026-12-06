import {storyQuests,storyRecord,storyStage,storyRoute,storyReady,storyContact,storyObjective,storyEnding,storyReward,storyUnlocked} from "../story-quests.js";
import {npcById} from "../npcs.js";
import {campaignState} from "../campaign.js";
const title=(q,r)=>r?.status==="done"?"Завершено":r?"Выполняется":"Доступно";
const link=s=>s.kind==="book"?"lore-library":s.kind==="guild"?"guild-info:"+s.target:s.kind==="dungeon"?"dungeon-focus:"+s.target:s.kind==="record"?"site-info:"+s.target:["survey","gather"].includes(s.kind)?"locate:"+s.target:null;
export function storyDirectory(h,esc,btn){
 return '<section class="story-panel"><header class="story-banner"><small>ХРОНИКИ ПУТЕШЕСТВЕННИКА</small><h3>Истории Скайрима</h3><p>Авторские сюжетные цепочки и побочные поручения</p></header>'+btn("Основная кампания","main-campaign","btn")+btn("Местные предания","side-stories:all:all")+btn("История владений","lore-atlas")+''+storyQuests.map(q=>{const r=storyRecord(h,q),status=storyUnlocked(h,q)?title(q,r):"Закрыто";return '<article class="story-entry"><div><b>'+esc(q.title)+'</b><small>'+esc(q.main?"Основная история":q.branches.length?"Сюжетная цепочка":"Побочное задание")+' · '+esc(status)+'</small><p>'+esc(q.description)+'</p></div>'+btn("Сведения","story-info:"+q.id)+'</article>';}).join("")+'</section>';
}
export function storyMarkup(h,q,now,esc,btn){
 const r=storyRecord(h,q),s=r?storyStage(q,r):q.first,b=storyRoute(q,r),finished=r?.status==="done",near=s&&storyContact(h,s.npc,now);
 let content='<p>'+esc(q.description)+'</p>';
 if(q.main){const cs=campaignState(h);content+=btn("Кампания и свидетельства","main-campaign");if(q.id==="forgotten-legacy"&&cs.legacy)content+='<p class="story-chosen">'+esc(cs.legacy)+'</p>';}
 if(!r&&!storyUnlocked(h,q))return '<section class="story-panel"><h3>'+esc(q.title)+'</h3><p>Сначала заверши предыдущую связанную историю.</p>'+btn("Все истории","story-directory")+'</section>';
 if(r?.history?.length)content+='<div class="story-past">'+r.history.map(x=>'<div>◆ '+esc(x.title)+'</div>').join("")+'</div>';
 if(b)content+='<p class="story-chosen">Выбранный путь: '+esc(b.label)+'</p>';
 if(finished&&q.next)content+=btn("Следующая глава","story-info:"+q.next,"btn");
 if(finished)content+='<section class="story-ending"><h3>История завершена</h3><p>'+esc(storyEnding(q,r))+'</p><p>Получено: '+esc(storyReward(q,r))+'</p></section>';
 else if(s){
 content+='<section class="story-step"><small>'+(r?"ТЕКУЩАЯ ЦЕЛЬ":"НАЧАЛО ИСТОРИИ")+'</small><h3>'+esc(s.title)+'</h3><p>'+esc(s.text)+'</p><div class="row"><span>'+esc(storyObjective(h,s))+'</span><b>'+(r&&storyReady(h,s)?"Готово":"◇")+'</b></div><p>Собеседник: '+esc(npcById(s.npc).name)+'</p><div class="dlg-actions">'+btn("Найти собеседника","npc-map:"+s.npc)+(r&&link(s)?btn("К цели",link(s)):"")+'</div>';
 if(!r&&near)content+=btn("Принять задание","story-start:"+q.id,"btn");
 else if(r&&near&&storyReady(h,s)){if(q.branches.length&&r.stage===0)content+='<h4>Выбери дальнейший путь</h4>'+q.branches.map(b=>'<div class="story-choice">'+btn(b.label,"story-advance:"+q.id+":"+r.stage+":"+b.id,"btn")+'<small>'+esc(b.stage.text)+'</small></div>').join("");else content+=btn(q.branches.length&&r.stage<2?"Продолжить историю":"Завершить задание","story-advance:"+q.id+":"+r.stage,"btn");}
 else if(r)content+='<p class="subtle">Выполни цель и поговори с указанным жителем.</p>';
 content+='</section>';
 }
 return '<section class="story-panel"><header class="story-banner"><small>'+esc(title(q,r))+'</small><h3>'+esc(q.title)+'</h3><p>'+esc(storyReward(q,r))+'</p></header>'+content+btn("Все истории","story-directory")+'</section>';
}
export function npcStoryPanel(h,npc,esc,btn){
 const qs=storyQuests.filter(q=>{if(!storyUnlocked(h,q))return false;const r=storyRecord(h,q);return r?.status==="done"?q.first.npc===npc.id:(r?storyStage(q,r):q.first)?.npc===npc.id;});
 return qs.length?'<section class="story-npc"><h3>Истории и поручения</h3>'+qs.map(q=>'<div class="row"><span>'+esc(q.title)+' · '+esc(title(q,storyRecord(h,q)))+'</span>'+btn("Обсудить","story-info:"+q.id)+'</div>').join("")+'</section>':"";
}
