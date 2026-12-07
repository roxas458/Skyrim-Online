import {regionalLore,regionalById,cultureLore} from "../data/regional-lore.js";
import {worldCanon,dragonbornBookId,helgenNoteId} from "../data/world-canon.js";
import {legendJournal} from "./dragonborn-reports-view.js";
import {readingProgress,loreById,canRead} from "../books.js";
import {storyQuests,storyRecord} from "../story-quests.js";
import {npcById} from "../npcs.js";
import {city,location} from "../world.js";
const holdFor=n=>city(n?.place)?n.place:location(n?.place)?.hold;
export function loreAtlas(h,now,esc,btn){
 const completed=regionalLore.filter(p=>readingProgress(h,p.book)===loreById(p.book).pages.length).length;
 return '<section class="regional-lore"><header><small>ХРОНИКИ ТАМРИЭЛЯ</small><h3>История и культура</h3><p>Авторские записи для браузерной RPG. Региональные хроники прочитаны: '+completed+' / '+regionalLore.length+'</p></header>'+canonMarkup(h,now,esc,btn)+legendJournal(h,esc)+'<div class="regional-lore-grid">'+regionalLore.map(p=>'<article><small>ВЛАДЕНИЕ</small><h4>'+esc(p.name)+'</h4><p>'+esc(p.theme)+'</p><small>'+readingProgress(h,p.book)+' / '+loreById(p.book).pages.length+' стр.</small>'+btn("Хроника","lore-region:"+p.id)+'</article>').join("")+'</div><h3>Народы Тамриэля</h3><p class="subtle">Историко-культурные заметки не меняют способности героя и не описывают характер каждого представителя народа.</p><div class="regional-lore-grid">'+cultureLore.map(p=>'<article><h4>'+esc(p.name)+'</h4><small>'+esc(p.region)+'</small><p>'+esc(p.description)+'</p></article>').join("")+'</div>'+btn("Библиотека","lore-library")+'</section>';
}
export function regionLoreMarkup(h,id,now,esc,btn){
 const p=regionalById(id);if(!p)return "";
 const book=loreById(p.book),qs=storyQuests.filter(q=>holdFor(npcById(q.first.npc))===id);
 return '<section class="regional-lore"><header><small>РЕГИОНАЛЬНАЯ ХРОНИКА</small><h3>'+esc(p.name)+'</h3><p>'+esc(p.theme)+'</p></header><article><h4>'+esc(book.title)+'</h4><small>'+esc(book.author)+' · '+readingProgress(h,book.id)+' / '+book.pages.length+' стр.</small><p>Книга доступна на полках таверны и дворца столицы владения, а также в торговом каталоге.</p><div class="dlg-actions">'+(canRead(h,book.id,now)?btn("Читать","book-open:"+book.id,"btn"):"")+btn("На карте","locate:"+id)+btn("Книги и записки","lore-library")+'</div></article><h3>Местные истории</h3>'+qs.map(q=>'<article><h4>'+esc(q.title)+'</h4><p>'+esc(q.description)+'</p><small>'+esc(storyRecord(h,q)?.status==="done"?"Завершено":storyRecord(h,q)?"Выполняется":"Доступно")+'</small>'+btn("Обсудить","story-info:"+q.id)+'</article>').join("")+btn("Все владения","lore-atlas")+'</section>';
}
export function npcRegionalLore(npc,esc,btn){
 const p=regionalById(holdFor(npc));return p?'<section class="regional-npc-lore"><h3>Местные предания</h3><p>'+esc(p.theme)+'</p>'+btn("История владения","lore-region:"+p.id)+'</section>':"";
}

export function canonMarkup(h,now,esc,btn){
 return '<section class="world-canon"><small>КАНОН SKYRIM ONLINE · 4Э 201</small><h3>'+esc(worldCanon.start)+'</h3><p>'+esc(worldCanon.continuity)+'</p><p>'+esc(worldCanon.playerRole)+'</p><h4>Последний Драконорождённый</h4><p>'+esc(worldCanon.dragonborn.role)+'. '+esc(worldCanon.dragonborn.status)+'.</p><details><summary>Что известно о начале истории</summary>'+worldCanon.facts.map(s=>'<p>'+esc(s)+'</p>').join("")+'</details><details><summary>Что ещё не определено</summary>'+worldCanon.open.map(s=>'<p>'+esc(s)+'</p>').join("")+'</details><h4>Свидетельства эпохи</h4>'+[dragonbornBookId,helgenNoteId].map(id=>'<div class="row"><span>'+esc(loreById(id).title)+'</span>'+(canRead(h,id,now)?btn("Читать","book-open:"+id):'<small>Ищи на полках таверн и дворцов</small>')+'</div>').join("")+'</section>';
}
