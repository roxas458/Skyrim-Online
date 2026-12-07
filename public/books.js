import {localProfile} from "./location-development.js";
import {regionalById} from "./data/regional-lore.js";
import {dragonbornBookId,helgenNoteId} from "./data/world-canon.js";
import {loreBooks,loreNotes,loreTexts,loreById} from "./data/lore-texts.js";
import {cities} from "./world.js";
import {interiorRoom,objectsFor,objectNear} from "./interiors.js";
export {loreBooks,loreNotes,loreTexts,loreById};
export function shelfTitles(room){
 if(!room)return [];
 if(room.local)return localProfile(room.place)?.books||[];
 const i=Math.max(0,cities.findIndex(c=>c.id===room.place));
 const original=loreBooks.filter(b=>b.genre!=="Региональная хроника");
 const id=n=>original[(i+n)%original.length].id,regional=regionalById(room.place)?.book;
 if(room.kind==="inn")return [...new Set([id(0),id(1),"book","noteInn",...(regional?[regional]:[]),dragonbornBookId,...(["whiterun","falkreath"].includes(room.place)?[helgenNoteId]:[])])];
 if(room.kind==="court")return [...new Set([id(2),id(3),"noteCourt",...(regional?[regional]:[]),dragonbornBookId])];
 if(room.kind==="guild"){const books={companions:["bookTales","bookNord"],college:["bookMagic","loreStars"],thieves:["bookTrade","loreRoads"],legion:["bookHolds","bookTamriel"],stormcloaks:["bookNord","bookTales"]};return books[room.guild]||[];}
 if(room.kind==="shop")return [id(4),id(5),"noteMerchant"];
 return [];
}
export function nearBookshelf(h,now){const b=interiorRoom(h);return !!b&&objectsFor(b).some(o=>o.action==="bookshelf"&&objectNear(h,o,now));}
export function shelfHas(h,id,now){return nearBookshelf(h,now)&&shelfTitles(interiorRoom(h)).includes(id);}
export function readRecord(h,id){return h?.readBooks?.[id]||null;}
export function canRead(h,id,now){return !!loreById(id)&&!!h&&(h.inventory?.[id]>0||!!readRecord(h,id)||shelfHas(h,id,now));}
export function canTakeBook(h,id,now){return !!loreById(id)&&shelfHas(h,id,now)&&!h?.shelfCopies?.includes(id)&&!(h.inventory?.[id]>0);}
export function bookmarkPage(h,id){const b=loreById(id);if(!b)return 0;const p=readRecord(h,id)?.page;return Number.isInteger(p)?Math.min(b.pages.length-1,Math.max(0,p)):0;}
export function readingProgress(h,id){const b=loreById(id);if(!b)return 0;return Math.min(b.pages.length,Math.max(0,readRecord(h,id)?.furthest||0));}
