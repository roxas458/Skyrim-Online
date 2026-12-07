import {archiveHold} from "../../public/justice.js";
import {registerArchiveLoan} from "./justice.js";
import {loreById,canRead,canTakeBook,bookmarkPage,readingProgress} from "../../public/books.js";
import {check,log} from "./core.js";
export function booksAction(h,a,now){
 if(!["book-open","book-page","book-take"].includes(a.type))return null;
 const b=typeof a.item==="string"&&loreById(a.item);
 check(b,"Книга не найдена.",409);
 if(a.type==="book-take"){
  check(canTakeBook(h,b.id,now),"Экземпляр недоступен или уже получен.",409);
  const hold=archiveHold(h,now);
  if(hold)registerArchiveLoan(h,b.id,hold,now);
  h.shelfCopies=[...(h.shelfCopies||[]),b.id];h.inventory[b.id]=(h.inventory[b.id]||0)+1;
  log(h,now,"Получено из библиотеки: "+b.title);return h;
 }
 check(canRead(h,b.id,now),"Сначала найди книгу.",409);
 const old=h.readBooks?.[b.id];
 const page=a.type==="book-open"?bookmarkPage(h,b.id):a.page;
 check(Number.isSafeInteger(page)&&page>=0&&page<b.pages.length,"Страница недоступна.",409);
 check(a.type==="book-open"||old,"Сначала открой книгу.",409);
 h.readBooks||={};h.readBooks[b.id]={page,first:old?.first??now,last:now,furthest:Math.max(readingProgress(h,b.id),Math.min(b.pages.length,page+(b.kind==="book"?2:1)))};
 if(!old)log(h,now,"Открыта книга: "+b.title);
 return h;
}
