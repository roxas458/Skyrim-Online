import {homeStation,homeCollectionReady,homeCollection,collectionLoad,collectionAllows,houseCollections,houseStyles,homeProperty} from "../../public/housing.js";
import {availableCount} from "../../public/settlements.js";
import {check,log} from "./core.js";
export function housingAction(h,a,now){
 if(!["house-style","house-store","house-retrieve"].includes(a.type))return null;
 if(a.type==="house-style"){const place=homeStation(h,"work",now);check(place&&typeof a.style==="string"&&Object.hasOwn(houseStyles,a.style),"Подойди к месту обустройства собственного дома.",409);homeProperty(h,place).style=a.style;return h;}
 const kind=a.collection;check(typeof kind==="string"&&Object.hasOwn(houseCollections,kind),"Нет такого хранилища.",409);
 const place=homeCollectionReady(h,kind,now);check(place,"Сначала обустрой хранилище и подойди к нему.",409);
 check(typeof a.item==="string"&&collectionAllows(kind,a.item)&&Number.isSafeInteger(a.quantity)&&a.quantity>=1&&a.quantity<=5,"Неверный предмет или количество.",409);
 const prop=homeProperty(h,place),items=homeCollection(h,place,kind),n=a.quantity,id=a.item;
 if(a.type==="house-store"){check(availableCount(h,id)>=n&&collectionLoad(h,place,kind)+n<=houseCollections[kind].capacity,"Недостаточно свободных предметов или места.",409);h.inventory[id]-=n;if(h.inventory[id]===0)h.favorites=(h.favorites||[]).filter(x=>x!==id);items[id]=(items[id]||0)+n;}
 else{check((items[id]||0)>=n,"В хранилище нет столько предметов.",409);items[id]-=n;h.inventory[id]=(h.inventory[id]||0)+n;if(!items[id])delete items[id];}
 prop.collections||={};prop.collections[kind]=items;return h;
}
