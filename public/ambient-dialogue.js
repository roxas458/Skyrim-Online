import {distance} from "./world.js";
import {memoryFor} from "./npcs.js";
import {householdFor,friendFor} from "./households.js";
import {eventAt} from "./world-events.js";
import {regionalClimate} from "./regional-weather.js";
import {personalityFor} from "./dialogue.js";
import {personalities} from "./data/npcs/dialogue.js";
import {styles,scripts,workLines} from "./data/npcs/conversations.js";
import {rumoursAt} from "./rumours.js";
import {dragonbornRumour} from "./dragonborn-lore.js";
import {dragonResidentLine} from "./dragons.js";
import {TALK_RADIUS,HEAR_RADIUS} from "./proximity.js";
const hash=s=>[...s].reduce((n,c)=>(Math.imul(n,31)+c.charCodeAt(0))>>>0,0);
export function voiceStyle(npc){const p=personalityFor(npc);return styles[Object.keys(personalities).find(k=>personalities[k]===p)||"reserved"];}
const pick=(arr,roll)=>arr[roll%arr.length];
function line(e,text,topic){const {rate,pitch}=voiceStyle(e.npc);return {npc:e.npc.id,name:e.npc.name,text,topic,rate,pitch};}
const eligible=e=>e.motion.available&&!e.motion.travelling&&e.range<=HEAR_RADIUS;
export function approachGreeting(entries,hero,now,previous=new Set(),excluded=new Set()){
 const e=entries.find(x=>eligible(x)&&x.range<=TALK_RADIUS&&!previous.has(x.npc.id)&&!excluded.has(x.npc.id));if(!e)return [];
 const m=memoryFor(hero,e.npc.id),roll=hash(e.npc.id+":"+Math.floor(now/15000)),style=voiceStyle(e.npc);
 return [line(e,m.task==="done"&&roll%3===0?"Спасибо за помощь, "+hero.name+". Не забыл твоего доброго дела.":m.trust>=10?"С возвращением, "+hero.name+"! Рад нашей встрече.":m.meetings>0?"Снова встретились, "+hero.name+". "+pick(style.greetings,roll):pick(style.greetings,roll),"greeting")];
}
function affinity(a,b){const h=householdFor(a.id);return h&&h===householdFor(b.id)?2:friendFor(a.id)?.id===b.id?1:0;}
export function ambientExchange(entries,hero,now,excluded=new Set(),recentTopics=new Set()){
 const candidates=entries.filter(e=>eligible(e)&&!excluded.has(e.npc.id));if(!candidates.length)return [];
 const first=candidates[0],n=first.npc,place=first.motion.place,roll=hash(n.id+":"+Math.floor(now/15000)),event=eventAt(place,now);
 const second=candidates.slice(1).filter(e=>e.motion.place===place&&distance(first.motion.position,e.motion.position)<=.28).sort((a,b)=>affinity(n,b.npc)-affinity(n,a.npc)||a.range-b.range)[0];
 const weather=regionalClimate(now,place),rumour=rumoursAt(place,now)[0];
 if(second){
  const kind=affinity(n,second.npc),choices=[];
  if(kind===2)choices.push(["family",pick(scripts.family,roll)]);
  if(kind===1)choices.push(["friend",pick(scripts.friend,roll)]);
  if(event)choices.push(["event:"+event.id,["Слышал новости с площади?","Да. "+event.news,"Надеюсь, жители справятся со своими заботами.","Зайду узнать подробности, когда освобожусь."]]);
  if(rumour)choices.push(["rumour:"+rumour.id,["Какие вести принесли путники?","Говорят, в соседних краях было событие: "+rumour.title.toLowerCase()+".","Давно пришли эти вести?",rumour.end<=now?"Событие уже закончилось, но о нём ещё рассказывают.":"Недавно, с прибывшими из соседнего поселения."]]);
  const sky=dragonResidentLine(second.npc,place,now);if(sky)choices.push(["dragon-sky",["Какие вести из окрестностей?",sky,"Будем внимательны к новым вестям."]]);
  const legend=dragonbornRumour(second.npc,place,now);if(legend)choices.push(["dragonborn",["Что слышно о Драконорождённом?",legend,"Надеюсь, однажды узнаем больше."]]);
  choices.push(["weather",scripts.weather[weather.temperature<0?0:1]],["work",pick(scripts.work,roll)],["local",pick(scripts.local,roll)]);
  const fresh=choices.filter(([topic])=>!recentTopics.has(topic));if(fresh.length){const [topic,lines]=["family","friend"].includes(fresh[0][0])?fresh[0]:pick(fresh,roll);return lines.map((text,i)=>line(i%2?second:first,text,topic));}
 }
 const topic="work:"+n.role,style=voiceStyle(n);
 if(!recentTopics.has("dragonborn")&&roll%7===0){const legend=dragonbornRumour(n,place,now);if(legend)return [line(first,legend,"dragonborn")];}
 if(event&&!recentTopics.has("event:"+event.id)&&roll%3===0)return [line(first,event.news,"event:"+event.id)];
 if(!recentTopics.has(topic))return [line(first,pick(workLines[n.role]||style.greetings,roll),topic)];
 if(!recentTopics.has("farewell"))return [line(first,style.farewell,"farewell")];
 return [];
}
export function conversationAudible(lines,entries){
 const speakers=[...new Set(lines.map(l=>l.npc))].map(id=>entries.find(e=>e.npc.id===id&&eligible(e)));
 return speakers.every(Boolean)&&(speakers.length<2||speakers[0].motion.place===speakers[1].motion.place&&distance(speakers[0].motion.position,speakers[1].motion.position)<=.32);
}
