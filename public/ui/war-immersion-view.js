import {commandersFor,audienceTopics,factionPresence} from "../war-immersion.js";
export function commandPanel(side,near,esc,btn){
 const staff=commandersFor(side);if(!staff.length)return "";
 return '<section class="war-command"><small>ШТАБ · КОМАНДОВАНИЕ</small><h3>Лица кампании</h3>'+staff.map(c=>'<article class="war-officer '+esc(c.side)+'"><span class="war-officer-seal" aria-hidden="true">◆</span><div><b>'+esc(c.name)+'</b><small>'+esc(c.title)+'</small></div>'+(near?btn("Поговорить","war-audience:"+c.id+":values"):'<small>В штаб-квартире</small>')+'</article>').join("")+'<p class="subtle">Собеседники доступны у существующего стола представителя; это штабные контакты, не отдельные жители карты.</p>'+btn("Личная кампания","civil-war")+'</section>';
}
export function audienceMarkup(reply,esc,btn){
 if(!reply)return "";
 return '<section class="war-command war-audience '+esc(reply.side)+'"><header><small>'+esc(reply.title)+'</small><h3>'+esc(reply.name)+'</h3></header><div class="war-audience-line" role="status" aria-live="polite">«'+esc(reply.line)+'»</div><div class="war-audience-topics">'+Object.entries(audienceTopics).map(([id,label])=>btn(label,"war-audience:"+reply.id+":"+id)).join("")+'</div><div class="dlg-actions">'+btn("Вернуться в штаб","guild-info:"+reply.side)+btn("Кампания","civil-war")+'</div></section>';
}
export function factionMarkup(state,place,esc){
 const p=factionPresence(state,place);if(!p)return "";
 return '<div class="war-presence '+esc(p.control)+'"><span aria-hidden="true">◆</span><div><b>'+esc(p.label)+'</b><small>'+esc(p.notice)+'</small></div></div>';
}
