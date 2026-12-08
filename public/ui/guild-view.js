import {factionLifeMarkup} from "./faction-life-view.js";
import {factionLife} from "../faction-life.js";
import {guilds,guildById,guildRecord,guildRank,guildJoinStatus,atGuildDesk,chapterProgress,chapterTarget,canFieldReport} from "../guilds.js";
import {guildService} from "../civic-world.js";
import {city} from "../world.js";
import {interiorRoom} from "../interiors.js";
import {commandPanel} from "./war-immersion-view.js";
const emblem=g=>'<div class="guild-emblem" style="--guild-color:'+g.color+'" aria-hidden="true">'+g.symbol+'</div>';
export function guildDirectory(h,now,esc,btn){
 const count=guilds.filter(g=>guildRecord(h,g.id)).length;
 const active=guilds.filter(g=>guildRecord(h,g.id)?.active);
 return '<div class="guild-panel"><header class="guild-title"><small>ОРГАНИЗАЦИИ СКАЙРИМА</small><h3>Гильдии и фракции</h3><p>Членство: '+count+'/5 · Активные задания: '+active.length+'</p></header>'+btn("Гражданская война","civil-war")+guilds.map(g=>{
 const r=guildRecord(h,g.id);return '<article class="guild-card">'+emblem(g)+'<div class="guild-card-body"><b>'+esc(g.name)+'</b><small>'+esc(g.hq)+' · '+esc(city(g.city).name)+'</small><small>'+esc(guildRank(h,g))+(r?' · Главы '+r.completed+'/3 · Репутация '+r.reputation:"")+'</small><small>В зале: '+factionLife(g.id,now).present+'/4</small></div>'+btn("Подробнее","guild-info:"+g.id)+'</article>';
 }).join("")+(h.faction&&!guilds.some(g=>g.name===h.faction)?'<p>Прежняя принадлежность: '+esc(h.faction)+'. Для этой организации пока нет отдельной сюжетной линии.</p>':"")+'<p class="subtle">Можно вступать в несколько гильдий. Две стороны гражданского конфликта взаимоисключающие.</p></div>';
}
export function guildMarkup(h,g,now,esc,btn){
 const r=guildRecord(h,g.id),c=g.chapters[r?.completed||0],near=atGuildDesk(h,g.id,now),reason=guildJoinStatus(h,g,now),room=interiorRoom(h);
 const progress=c&&r?.active?chapterProgress(h,g,c):0;
 let controls=near?"":room?.guild===g.id?btn("Подойти к столу","guild-approach:"+g.id):btn("К штаб-квартире","building:guild-"+g.id,"btn");
 if(!r&&near)controls+=!reason?btn("Вступить","guild-join:"+g.id,"btn"):'<p>'+esc(reason)+'</p>';
 if(r&&c){
 if(near&&!r.active)controls+=btn("Принять задание","guild-accept:"+g.id,"btn");
 if(r.active&&canFieldReport(h,g,c)&&!r.field)controls+=btn("Сделать путевую отметку","guild-report:"+g.id,"btn");
 if(r.active&&c.kind==="field"&&!r.field)controls+=btn("Цель на карте","locate:"+c.target);
 if(near&&r.active&&progress>=c.count)controls+=btn("Завершить главу","guild-complete:"+g.id,"btn");
 }
 const chapters=g.chapters.map((q,i)=>'<article class="guild-chapter '+(r&&i<r.completed?"done":r&&i===r.completed&&r.active?"active":"")+'"><span class="chapter-number">'+(i+1)+'</span><div><b>'+esc(q.title)+'</b><small>'+(r&&i<r.completed?"Завершено":r&&i===r.completed?(r.active?"Выполняется":"Следующая глава"):"Ещё не открыто")+'</small></div></article>').join("");
 const current=r&&c?'<section class="guild-quest"><small>ГЛАВА '+(r.completed+1)+'</small><h3>'+esc(c.title)+'</h3><p>'+esc(c.description)+'</p><p>Цель: '+esc(chapterTarget(c)||c.target)+' · '+progress+'/'+c.count+'</p><progress value="'+progress+'" max="'+c.count+'"></progress><p>Награда: '+c.gold+' септимов · '+c.xp+' опыта · +10 репутации</p></section>':r?'<p class="guild-finished">Сюжетная линия завершена. '+esc(g.chapters.at(-1).ending)+'</p>':'<p>Поговори с представителем организации в её штаб-квартире.</p>';
 return '<section class="guild-panel"><header class="guild-title" style="--guild-color:'+g.color+'">'+emblem(g)+'<h3>'+esc(g.name)+'</h3><p>'+esc(g.hq)+' · '+esc(city(g.city).name)+'</p><p>Ранг: '+esc(guildRank(h,g))+' · Репутация '+(r?.reputation||0)+'/30</p>'+(r?'<p>Помощь владению: '+guildService(h,g.id)+' вкладов в дорожные события</p>':"")+'</header>'+commandPanel(g.id,near,esc,btn)+factionLifeMarkup(g.id,now,esc,btn)+'<h3>'+esc(g.story)+'</h3>'+chapters+current+'<div class="dlg-actions">'+controls+btn("Все организации","guild-directory")+'</div></section>';
}
