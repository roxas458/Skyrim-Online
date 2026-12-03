import {archiveHold,loanFor,lawFor} from "../justice.js";
import {loreTexts,loreBooks,loreNotes,loreById,shelfTitles,nearBookshelf,canRead,canTakeBook,bookmarkPage,readingProgress} from "../books.js";
import {interiorRoom} from "../interiors.js";
export function libraryMarkup(h,now,esc,btn,shelf=false){
 const archive=shelf&&archiveHold(h,now);
 const ids=shelf?shelfTitles(interiorRoom(h)):loreTexts.map(b=>b.id),known=loreTexts.filter(b=>h.readBooks?.[b.id]).length;
 if(shelf&&!nearBookshelf(h,now))return '<p>Подойди к книжной полке.</p>';
 return '<div class="lore-library">'+(archive?'<p class="justice-book-notice">Чтение бесплатно. Выданные архивные книги нужно вернуть в течение 5 минут. Просрочка: '+lawFor(archive).archiveFine+' септимов.</p>':"")+'<header><b>'+(shelf?"Книги на полке":"Личный каталог")+'</b><small>Открыто текстов: '+known+' / '+loreTexts.length+'</small></header>'+ids.map(id=>{
 const b=loreById(id),owned=!!h.inventory?.[id],read=canRead(h,id,now),progress=readingProgress(h,id);
 return '<article><div class="lore-spine '+b.kind+'" aria-hidden="true">'+(b.kind==="book"?"❦":"✦")+'</div><div class="lore-entry"><b>'+esc(b.title)+'</b><small>'+esc(b.author)+' · '+esc(b.genre)+' · '+b.pages.length+' стр.</small><small>'+ (owned?"В сумке · ":"")+(progress?"Открыто страниц: "+progress+"/"+b.pages.length:read?"Доступно":"Ещё не найдено")+'</small></div>'+(read?btn("Читать","book-open:"+id,"outline"):"")+'</article>';
 }).join("")+'<footer>'+btn(shelf?"Личный каталог":"Закрыть",shelf?"lore-library":"close")+'</footer></div>';
}
export function bookMarkup(h,id,now,esc,btn){
 const b=loreById(id);if(!b||!canRead(h,id,now))return '<p>Эта книга ещё не найдена.</p>';
 const archive=archiveHold(h,now),loan=loanFor(h,id);
 const p=bookmarkPage(h,id),single=b.kind==="note",start=single?0:Math.floor(p/2)*2,last=Math.min(b.pages.length-1,start+(single?0:1));
 const leaf=i=>'<article class="lore-leaf '+(i===0?"first":"")+'" aria-label="Страница '+(i+1)+'"><header>'+(i===0?'<span class="lore-ornament" aria-hidden="true">❦</span><h2>'+esc(b.title)+'</h2><small>'+esc(b.author)+'</small>':'<small class="running-title">'+esc(b.title)+'</small>')+'</header><div class="lore-prose">'+esc(b.pages[i]).split("\n\n").map(t=>'<p>'+t+'</p>').join("")+'</div><footer><span aria-hidden="true">✧</span><span>'+(i+1)+'</span></footer></article>';
 const previous=start>0?btn("‹ Назад","book-page:"+id+":"+Math.max(0,start-2)):'<button type="button" disabled>‹ Назад</button>';
 const next=last<b.pages.length-1?btn("Вперёд ›","book-page:"+id+":"+(start+2)):'<button type="button" disabled>Вперёд ›</button>';
 return '<section class="lore-reader '+(single?"single-note":"open-book")+'" data-lore-id="'+id+'" data-lore-page="'+start+'"><div class="reader-stage"><div class="lore-volume">'+leaf(start)+(single?"":last>start?leaf(last):'<article class="lore-leaf blank" aria-hidden="true"></article>')+'</div></div>'+(archive&&canTakeBook(h,id,now)?'<p class="justice-book-notice">Архивная выдача на 5 минут. Штраф за просрочку: '+lawFor(archive).archiveFine+' септимов.</p>':"")+'<div class="reader-controls">'+(single?"":previous)+'<span>'+(single?"Записка":"Страницы "+(start+1)+"–"+(last+1)+" / "+b.pages.length)+'</span>'+(single?"":next)+(canTakeBook(h,id,now)?btn(archive?"Взять на 5 мин. · E":"Взять · E","book-take:"+id,"btn"):"")+(loan&&archive===loan.hold?btn("Вернуть","justice-return:"+id):"")+btn("Закрыть · Esc","close")+'</div></section>';
}
