import {homes,availableCount} from "./settlements.js";
import {goods,currentLocation} from "./world.js";
import {interiorRoom,objectsFor,objectNear} from "./interiors.js";
import {loreById} from "./books.js";
export const houseStyles=Object.freeze({nord:"Северный очаг",forest:"Лесной дом",stone:"Каменный зал"});
export const houseCollections=Object.freeze({library:{name:"Личная библиотека",capacity:12,object:"library"},display:{name:"Коллекционная витрина",capacity:8,object:"display"}});
export function homeProperty(h,place){return homes[place]&&h?.properties?.[place]||null;}
export function homeStyle(h,place){const s=homeProperty(h,place)?.style;return Object.hasOwn(houseStyles,s)?s:"nord";}
export function homeCollection(h,place,kind){const c=homeProperty(h,place)?.collections?.[kind];return Object.fromEntries(goods.filter(g=>Number.isSafeInteger(c?.[g.id])&&c[g.id]>0).map(g=>[g.id,c[g.id]]));}
export const collectionLoad=(h,place,kind)=>Object.values(homeCollection(h,place,kind)).reduce((a,b)=>a+b,0);
export const collectionAllows=(kind,id)=>!!goods.find(g=>g.id===id)&&(kind==="library"?!!loreById(id):kind==="display");
export function homeStation(h,id,now){const b=interiorRoom(h);return b?.kind==="home"&&homeProperty(h,b.place)&&objectsFor(b).some(o=>o.id===id&&objectNear(h,o,now))?b.place:null;}
export function homeCollectionReady(h,kind,now){const def=houseCollections[kind];if(!def)return null;const place=homeStation(h,def.object,now);return place&&homeProperty(h,place).furnishings?.includes(kind)?place:null;}
