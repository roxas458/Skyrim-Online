import {commandersFor,audienceTopics,factionPresence} from "../war-immersion.js";
import {commanderResidents} from "../data/npcs/commanders.js";
import {npcById} from "../npcs.js";
import {residentPortrait} from "./population-view.js";
export function commandPanel(side,near,esc,btn){
 const staff=commandersFor(side);if(!staff.length)return "";
 return '<section class="war-command"><small>ШТАБ · КОМАНДОВАНИЕ</small><h3>Лица кампании</h3>'+staff.map(c=>'<article class="war-officer '+esc(c.side)+'">'+residentPortrait(npcById(commanderResidents[c.id].npcId),esc)+'<div><b>'+esc(c.name)+'</b><small>'+esc(c.title)+'</small></div>'+btn("Найти NPC","npc-map:"+commanderResidents[c.id].npcId)+(near?btn("Справка штаба","war-audience:"+c.id+":values"):"")+'</article>').join("")+'<p class="subtle">Командиры живут по расписанию. У стола представителя доступна справка штаба; для личной беседы найди NPC.</p>'+btn("Личная кампания","civil-war")+'</section>';
}
export function audienceMarkup(reply,esc,btn){
 if(!reply)return "";
 return '<section class="war-command war-audience '+esc(reply.side)+'"><header><small>'+esc(reply.title)+'</small><h3>'+esc(reply.name)+'</h3></header><div class="war-audience-line" role="status" aria-live="polite">«'+esc(reply.line)+'»</div><div class="war-audience-topics">'+Object.entries(audienceTopics).map(([id,label])=>btn(label,(reply.source==="npc"?"war-npc-audience:":"war-audience:")+reply.id+":"+id)).join("")+'</div><div class="dlg-actions">'+(reply.source==="npc"?btn("Вернуться к собеседнику","npc:"+reply.npcId):btn("Вернуться в штаб","guild-info:"+reply.side))+btn("Кампания","civil-war")+'</div></section>';
}
export function factionMarkup(state,place,esc){
 const p=factionPresence(state,place);if(!p)return "";
 return '<div class="war-presence '+esc(p.control)+'"><span aria-hidden="true">◆</span><div><b>'+esc(p.label)+'</b><small>'+esc(p.notice)+'</small></div></div>';
}
