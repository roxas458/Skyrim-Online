import {calendarAt,CALENDAR_EPOCH,WORLD_DAY,WORLD_HOUR} from "./world-calendar.js";
import {economyProfiles} from "./data/settlement-economy.js";
// Shared, deterministic world news. Original local stories, not copied Skyrim quests.
export const EVENT_EPOCH=CALENDAR_EPOCH+2*60;
const hash=s=>[...s].reduce((n,c)=>Math.imul(n^c.charCodeAt(0),16777619)>>>0,2166136261);
export const eventTypes=Object.freeze({
 fair:{title:"Торговая ярмарка",news:"На площади собираются торговцы из окрестных хозяйств. Местные мастера готовят товары к ярмарке.",item:"linen",quantity:2,gold:24,xp:12,supply:{materials:1.35,food:1.15},demand:{materials:1,food:1}},
 festival:{title:"Праздник у очага",news:"Жители готовят общий стол и украшают площадь. Старейшины приглашают путников помочь с припасами.",item:"bread",quantity:3,gold:24,xp:12,supply:{},demand:{food:2}},
 shortage:{title:"Неурожай",news:"Местные хозяйства собрали меньше припасов, чем ожидали. Семьям нужна помощь до следующей поставки.",item:"wheat",quantity:3,gold:30,xp:15,supply:{food:.45,ingredients:.8},demand:{food:2}},
 harvest:{title:"Щедрый урожай",news:"Хозяйства привезли свежие продукты. Жители собираются на площади и готовят запасы на будущее.",item:"salt",quantity:2,gold:20,xp:10,supply:{food:1.65,ingredients:1.2},demand:{}},
 repairs:{title:"Ремесленные работы",news:"Мастера чинят лавки и хозяйственные постройки. Для работы нужны дополнительные материалы.",item:"iron",quantity:2,gold:30,xp:15,supply:{materials:.8},demand:{materials:2}},
 herbal:{title:"Сбор трав",news:"Травники собирают местные растения и пополняют запасы мастерских. Нужны дополнительные ингредиенты.",item:"herb",quantity:3,gold:27,xp:12,supply:{ingredients:1.65},demand:{ingredients:1}}
});
const keys=Object.keys(eventTypes);
export function eventAt(place,now){
 if(!Object.hasOwn(economyProfiles,place))return null;
 const day=Math.floor(now/WORLD_DAY);if(day<EVENT_EPOCH)return null;
 const shift=hash(place)%4,block=Math.floor((day-EVENT_EPOCH+shift)/4),start=EVENT_EPOCH+block*4-shift;
 if(start<EVENT_EPOCH||day>=start+2)return null;
 const season=calendarAt(start*WORLD_DAY).seasonId;
 let type=keys[hash(place+":"+block)%keys.length];
 if(type==="harvest"&&season==="winter")type="shortage";
 const def=eventTypes[type],id=place+"~"+start+"~"+type;
 const title=type==="festival"?({winter:"Праздник у очага",spring:"Праздник первых всходов",summer:"Праздник долгого дня",autumn:"Праздник урожая"})[season]:def.title;
 return {id,place,type,start:start*WORLD_DAY,end:(start+2)*WORLD_DAY,...def,title};
}
export function eventById(id,now){
 if(typeof id!=="string"||id.length>100)return null;
 const e=eventAt(id.split("~")[0],now);return e?.id===id?e:null;
}
export function activeEvents(now){return Object.keys(economyProfiles).map(p=>eventAt(p,now)).filter(Boolean);}
export function eventEconomy(place,now){const e=eventAt(place,now);return e?{supply:e.supply,demand:e.demand}:{supply:{},demand:{}};}
export function eventStatus(hero,e){return hero?.eventTasks?.[e.id]?.status||"available";}
export function recentEventTasks(hero,now){return Object.values(hero?.eventTasks||{}).filter(t=>t.end>now).sort((a,b)=>a.end-b.end);}
// A delayed caravan remains on the road and arrives later; only new cycles are affected.
export function routeDelay(id,cycleStart,slack){
 if(cycleStart<EVENT_EPOCH*WORLD_DAY||hash(id+":"+cycleStart)%4!==0)return 0;
 return Math.max(0,Math.min(slack-1,(2+hash("delay:"+id+":"+cycleStart)%3)*WORLD_HOUR));
}
