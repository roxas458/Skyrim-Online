import {localProfile} from "./location-development.js";
import {perkBonus} from "./data/perks.js";
import {climate,tradeQuote,location} from "./world.js";
import {shops,shopAllows} from "./settlements.js";
import {npcsAt,roles} from "./npcs.js";
import {npcMotion,npcsPresent} from "./npc-movement.js";
import {economyProfiles} from "./data/settlement-economy.js";
import {deliveryStock} from "./caravans.js";
import {householdPresence} from "./households.js";
import {eventAt} from "./world-events.js";
import {settlementActivitySummary} from "./settlement-routines.js";
import {dailyLifeSummary} from "./npc-life.js";
import {distributionStock} from "./item-distribution.js";
export const economyDay=now=>Math.floor(now/1440000);
export const categories={food:"Пища",ingredients:"Ингредиенты",materials:"Материалы",equipment:"Броня и одежда",weapons:"Оружие",potions:"Зелья",books:"Книги",misc:"Прочее"};
const hash=s=>[...s].reduce((n,c)=>(Math.imul(n,31)+c.charCodeAt(0))>>>0,0);
export function shopHours(shop,now){
 const hour=climate(now).hour,open=shop.id==="inn"?0:8,close=shop.id==="inn"?24:18;
 return {open,close,available:hour>=open&&hour<close};
}
export function stockBase(place,shop,item,now){
 if(!shopAllows(shop,item))return 0;
 const profile=economyProfiles[place],day=economyDay(now);
 const abundant=profile?.[1]===item.category,needed=profile?.[2]===item.category;
 const rarity=item.base>=500?3:item.base>=150?6:14;
 const roll=hash(place+":"+shop.id+":"+item.id+":"+day);
 const base=Math.max(2,rarity+(roll%5)+(abundant?8:0)-(needed?2:0));
 return distributionStock(item,place,base,roll);
}
export function stockState(place,shop,item,now,delta=0){
 const base=stockBase(place,shop,item,now);
 const delivered=base?deliveryStock(place,shop.id,item.id,now):0;
 return {base,delivered,count:Math.max(0,base+delivered+delta),capacity:Math.max(base*2+20+delivered,base+delivered+delta)};
}
export function economyQuote(item,place,shop,now,hero,delta=0,knownStock=null){
 const base=tradeQuote(item,place,now,hero),stock=knownStock??stockState(place,shop,item,now,delta);
 const ratio=stock.base?stock.count/stock.base:1;
 const factor=ratio<.35?1.25:ratio<.7?1.10:ratio>1.5?.85:ratio>1.2?.95:1;
 const event=eventAt(place,now),pressure=event?(event.demand[item.category]||0)*.05-(Math.max(0,(event.supply[item.category]??1)-1)*.12):0;
 const modifier=Math.max(.85,Math.min(1.15,1+pressure));
 const buy=Math.max(2,Math.round(base.buy*factor*modifier*(1-perkBonus(hero,"trade","speech"))));
 return {buy,sell:Math.min(buy-1,Math.max(1,Math.round(base.sell*factor*modifier)))};
}
export const stockKey=(shop,item)=>shop+":"+item;
export function settlementSummary(place,now){
 const p=location(place),local=localProfile(place),profile=economyProfiles[place]||(local?.roles?[local.industry,["farm","dock","village"].includes(p.type)?"food":"materials","food"]:null);
 if(!p||!profile)return null;
 const residents=npcsPresent(place,now).map(n=>({npc:n,motion:npcMotion(n,now)}));
 const homeTotal=npcsAt(place).length,guests=residents.filter(x=>x.motion.guest).length,away=homeTotal-residents.filter(x=>!x.motion.guest).length;
 const migrants=residents.filter(x=>x.motion.guest&&x.npc.migration).length;
 const professions=Object.fromEntries([...new Set(residents.map(x=>x.npc.role))].map(role=>[role,residents.filter(x=>x.npc.role===role).length]));
 const homes=householdPresence(place,residents.map(x=>x.npc));
 const social=residents.filter(x=>x.motion.social&&!x.motion.moving).length;
 const working=residents.filter(({npc,motion})=>motion.available&&!motion.moving&&motion.activity===roles[npc.role].work).length;
 return {name:p.name,industry:profile[0],production:categories[profile[1]],demand:categories[profile[2]],day:economyDay(now),hour:climate(now).hour,total:residents.length,homeTotal,guests,away,migrants,professions,households:homes.length,occupiedHomes:homes.filter(h=>h.present>0).length,dailyLife:dailyLifeSummary(residents),publicLife:settlementActivitySummary(residents,now),social,working,moving:residents.filter(x=>x.motion.moving).length,resting:residents.filter(x=>!x.motion.available&&!x.motion.moving).length,shops:shops(place).map(s=>({...s,...shopHours(s,now)}))};
}
