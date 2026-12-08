// Shared world-clock encounters. No per-player spawn or background timer.
import {sites} from "./locations.js";
import {distance,worldPosition,validPoint} from "./world.js";
import {regions,regionalClimate} from "./regional-weather.js";
import {npcs,npcById} from "./npcs.js";
import {npcMotion} from "./npc-movement.js";
import {BEHAVIOR_EPOCH,severeWeather} from "./npc-behavior.js";
import {CAMP_DURATION} from "./npc-travel.js";
import {nameHash} from "./data/tamriel-names.js";
export const WILDERNESS_WINDOW=360000, CAMP_TURN=6000;
const templates=[
 {type:"nature-notes",title:"Заметки натуралиста",symbol:"❧",text:"Здесь можно описать местные растения и животных для своего путевого дневника.",action:"Сделать запись",xp:4,gold:0},
 {type:"old-marker",title:"Забытый путевой камень",symbol:"✧",text:"На выветрившемся камне остались старые знаки. Сделай зарисовку для летописи.",action:"Зарисовать знаки",xp:5,gold:0},
 {type:"traveller-record",title:"Записи путешественника",symbol:"▤",text:"На сухом камне лежит записка о здешних природных местах. Можно переписать полезные сведения.",action:"Изучить записку",xp:4,gold:0}
];
const pools=new Map();
function pool(region){
 if(!pools.has(region))pools.set(region,sites.filter(p=>p.hold===region&&["grove","pass","landmark","shrine"].includes(p.type)&&validPoint(p)).sort((a,b)=>a.id.localeCompare(b.id)));
 return pools.get(region);
}
export function wildernessDiscoveries(now){
 const slot=Math.floor(now/WILDERNESS_WINDOW),start=slot*WILDERNESS_WINDOW,end=start+WILDERNESS_WINDOW;
 return Object.keys(regions).flatMap((region,i)=>{
  const choices=pool(region);if(!choices.length)return [];
  const seed=nameHash(region+":"+slot),p=choices[seed%choices.length],def=templates[(slot+i)%templates.length];
  return [{...def,id:region+"~"+slot+"~"+def.type,region,regionName:regions[region].name,start,end,site:p.id,position:{x:p.x,y:p.y},routeName:p.name,wilderness:true}];
 });
}
let travellers;
export function activeCamps(now){
 travellers??=npcs.filter(n=>n.wildernessResident);
 const groups=new Map();
 for(const n of travellers){
  const m=npcMotion(n,now);if(!m.camp)continue;
  const group=m.camp.group,entries=groups.get(group)||[];entries.push({npc:n,motion:m});groups.set(group,entries);
 }
 return [...groups.entries()].flatMap(([group,entries])=>{
  if(entries.length!==2||distance(entries[0].motion.position,entries[1].motion.position)>.28)return [];
  const end=now+Math.min(...entries.map(e=>e.motion.camp.remaining)),start=end-CAMP_DURATION;
  const position={x:(entries[0].motion.position.x+entries[1].motion.position.x)/2,y:(entries[0].motion.position.y+entries[1].motion.position.y)/2};
  const region=entries[0].npc.place,participants=entries.map(e=>e.npc.id).sort(),id="camp~"+group+"~"+start;
  return [{id,type:"wilderness-camp",title:"Привал путешественников",symbol:"⌂",text:participants.map(id=>npcById(id).name).join(" и ")+" остановились передохнуть и обменяться новостями.",action:"Присоединиться к беседе",xp:3,gold:0,region,regionName:regions[region].name,start,end,position,routeName:"Окрестности · вне дорог",wilderness:true,participants}];
 });
}
export function wildernessEncounters(now){return [...wildernessDiscoveries(now),...activeCamps(now)];}
const scripts=[
 ["Как прошёл путь?","Спокойно. Мне удалось узнать немало нового об этих местах.","Давай сверим записи, прежде чем отправимся дальше.","Хорошая мысль. Потом продолжим путешествие."],
 ["Давно не было возможности передохнуть.","И правда. В дороге особенно ценишь тихий привал.","Что интересного удалось увидеть сегодня?","Расскажу по пути. Сейчас стоит немного отдохнуть."],
 ["Есть новости из соседнего поселения?","Жители готовятся к новому дню, торговцы привозят припасы.","Передадим вести, когда доберёмся до следующей остановки.","Согласен. Путникам полезно делиться новостями."]
];
export function campConversation(camp,now){
 if(!camp?.participants||now<camp.start||now>=camp.end)return null;
 const cycle=Math.floor((now-camp.start)/(4*CAMP_TURN)),start=camp.start+cycle*4*CAMP_TURN,seed=nameHash(camp.id+":"+cycle),weather=regionalClimate(start,camp.position);
 const texts=start>=BEHAVIOR_EPOCH&&severeWeather(weather)?["Погода сегодня переменчива.","Да, "+weather.weather.toLowerCase()+". Хорошо, что нашлось время передохнуть.","Перед дальнейшим путём стоит проверить припасы.","Согласен. Не будем спешить."]:start>=BEHAVIOR_EPOCH&&(weather.hour<6||weather.hour>=22)?["Уже темнеет вокруг.","Хорошо, что встретились на привале.","Расскажи о следующей остановке.","Сверим карту, прежде чем продолжать путь."]:scripts[seed%scripts.length];
 const lines=texts.map((text,i)=>{const n=npcById(camp.participants[i%2]);return {npc:n.id,name:n.name,text,topic:"wilderness-camp",rate:.92,pitch:1};});
 const index=Math.floor((now-start)/CAMP_TURN);
 return {conversation:{id:camp.id+":"+cycle,start,end:Math.min(camp.end,start+4*CAMP_TURN),speakers:camp.participants,topic:"wilderness-camp",lines},index,line:lines[index],until:Math.min(camp.end,start+(index+1)*CAMP_TURN)};
}
export function audibleWildernessConversation(hero,now,radius=.45){
 if(!hero||hero.interior)return null;
 const pos=worldPosition(hero,now),near=activeCamps(now).flatMap(c=>{
  const entries=c.participants.map(id=>{const npc=npcById(id),motion=npcMotion(npc,now);return {npc,motion,range:distance(pos,motion.position)};});
  if(entries.some(e=>e.range>radius))return [];
  const conv=campConversation(c,now);return [{...conv,entry:entries.find(e=>e.npc.id===conv.line.npc),range:Math.max(...entries.map(e=>e.range))}];
 });
 return near.sort((a,b)=>a.range-b.range||a.conversation.id.localeCompare(b.conversation.id))[0]||null;
}
