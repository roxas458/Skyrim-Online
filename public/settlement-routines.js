// Shared, bounded schedules for optional public gatherings. Existing work,
 // travel, household and faction schedules retain their priorities.
import {npcsAt,npcSchedule,roles} from "./npcs.js";
import {socialEvent} from "./households.js";
import {eventAt} from "./world-events.js";
import {city,location,mapAspect,validPoint,nearbyLocation} from "./world.js";
import {regionalClimate} from "./regional-weather.js";
import {WORLD_HOUR,WORLD_DAY} from "./world-calendar.js";
import {nameHash} from "./data/tamriel-names.js";
export const SETTLEMENT_LIFE_EPOCH=Date.UTC(2026,11,8,12);
export const settlementActivityLabels=Object.freeze({
 market:"Посещает рынок",fair:"Гуляет на ярмарке",festival:"Участвует в празднике",meal:"Общая трапеза",stories:"Вечер рассказов",morning:"Утренние встречи",music:"Музыкальный вечер"
});
const cache=new Map(),MAX=512;
export function gatheringPlan(place,now){
 if(now<SETTLEMENT_LIFE_EPOCH||!place||!Number.isFinite(now))return null;
 const start=Math.floor(now/WORLD_HOUR)*WORLD_HOUR,hour=Math.floor(start/WORLD_HOUR)%24,key=place+":"+start;
 if(cache.has(key))return cache.get(key);
 const p=location(place),e=eventAt(place,start),w=regionalClimate(start,place),bad=["Северный ветер","Дождь","Лёгкий снег"].includes(w.weather)||w.temperature<=-12;
 const publicKind=city(place)?"inn":"hall";
 let id=null,indoor=false;
 if(hour>=16&&hour<19&&["fair","festival","harvest"].includes(e?.type)){id=e.type==="fair"?"fair":"festival";indoor=bad;}
 else if([11,12,17,18].includes(hour)){id="meal";indoor=true;}
 else if(hour===20||hour===21){id=Math.floor(start/WORLD_DAY)%2===0?"stories":"music";indoor=true;}
 else if(hour===7){id="morning";indoor=bad;}
 else if([8,9,16].includes(hour)){id="market";indoor=bad;if(!city(place)&&!e)id=null;}
 let result=null;
 if(p&&id){
  const pool=npcsAt(place).filter(n=>{
   const s=npcSchedule(n,start);
   return !n.travel&&!n.migration&&!n.guildMember&&!n.commander&&!n.nightInn&&s.available&&s.activity!==roles[n.role].work&&!socialEvent(n,hour);
  }).sort((a,b)=>nameHash(key+":"+a.id)-nameHash(key+":"+b.id)||a.id.localeCompare(b.id));
  const members=pool.slice(0,indoor?4:6).map((npc,seat)=>{
   const angle=seat*Math.PI/3,r=city(place)? .18 : .10,point={x:p.x+Math.cos(angle)*r/mapAspect,y:p.y+Math.sin(angle)*r};
   const target=validPoint(point)&&nearbyLocation(point)?.id===place?point:{x:p.x,y:p.y};
   return {id:npc.id,seat,target};
  });
  if(members.length>=2)result={id:key+":"+id,kind:id,label:settlementActivityLabels[id],place,start,end:start+WORLD_HOUR,building:indoor?place+"-"+publicKind:null,topic:e?.title||null,members};
 }
 cache.set(key,result);if(cache.size>MAX)cache.delete(cache.keys().next().value);return result;
}
export function residentGathering(npc,now,buildingById){
 const p=gatheringPlan(npc.place,now),m=p?.members.find(m=>m.id===npc.id);
 if(!m||p.building&&!buildingById(p.building))return null;
 return {id:p.id,kind:p.kind,label:p.label,building:p.building,topic:p.topic,seat:m.seat,target:m.target,start:p.start,end:p.end};
}
export function publicConversation(kind,guest,now){
 if(guest)return ["Давно ты прибыл в наше поселение?","Недавно. В дороге довелось увидеть много интересных мест.","Расскажи о соседних поселениях.","С удовольствием, здесь тоже хочется узнать местные истории."];
 const lines={market:["Какие товары сегодня на площади?","Местные мастера привезли свои изделия.","Загляну к торговцам, когда освобожусь.","Хорошо, увидимся на площади."],fair:["Сегодня много людей на ярмарке.","Да, из окрестностей привезли разные товары.","Хорошо, что нашлось время встретиться.","Пойдём посмотрим, что нового."],festival:["Как приятно увидеть всех вместе.","Сегодня можно отложить заботы и отдохнуть.","Давай послушаем местные истории.","Хорошая мысль."],meal:["Приятного аппетита!","Спасибо. Хорошо отдохнуть посреди дня.","Как идут твои дела?","Поговорим за общим столом."],music:["Что бы послушать сегодня?","Мне нравятся старые северные напевы.","У каждого края свои мелодии.","Расскажешь о них?"]};
 return lines[kind]||["Как проходит день?","Неплохо, рад встрече.","Есть какие-нибудь новые истории?","Давай поговорим, пока есть время."];
}
export function settlementActivitySummary(entries,now){
 const groups=new Map(),streets=entries.filter(({motion:m})=>m.visible&&!m.interior&&!m.travelling).length,inside=entries.filter(({motion:m})=>m.interior&&!m.moving).length;
 const publicGuests=entries.filter(({motion:m})=>m.guest&&m.interior).length;
 for(const {npc,motion:m} of entries){
  if(!m.civic||m.moving||!m.available||m.travelling||m.civic.building&&m.interior?.building!==m.civic.building)continue;
  const c=m.civic,old=groups.get(c.id)||{id:c.id,kind:c.kind,label:c.label,building:c.building,count:0,participants:[]};
  old.count++;old.participants.push({id:npc.id,name:npc.name});groups.set(c.id,old);
 }
 const hour=Math.floor(now/WORLD_HOUR)%24,phase=hour<6||hour>=22?"Ночь":hour<10?"Утро":hour<17?"День":"Вечер";
 return {phase,streets,inside,publicGuests,gatherings:[...groups.values()].filter(g=>g.count>=2)};
}
