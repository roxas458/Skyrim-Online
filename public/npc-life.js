// Deterministic social simulation: no background timers or random client state.
import {npcs,roles,npcSchedule,worldDay,memoryFor} from "./npcs.js";
import {householdFor,relationsFor} from "./households.js";
import {regionalClimate} from "./regional-weather.js";
import {eventAt} from "./world-events.js";
import {personalities,individualDialogue} from "./data/npcs/dialogue.js";
const hash=s=>[...s].reduce((n,c)=>Math.imul(n^c.charCodeAt(0),16777619)>>>0,2166136261);
const keys=Object.keys(personalities);
export const interests=Object.freeze({
 lore:{name:"Старинные истории",line:"Люблю читать старые летописи и слушать рассказы о прошлом."},
 nature:{name:"Природа",line:"Люблю наблюдать, как меняются леса, реки и горы в разные времена года."},
 music:{name:"Музыка",line:"В свободное время люблю слушать песни у очага."},
 craft:{name:"Ремесло",line:"Мне интересно, как мастера создают красивые и полезные вещи."},
 maps:{name:"Карты и путешествия",line:"Собираю рассказы о дорогах и далёких поселениях."},
 garden:{name:"Сад и растения",line:"Мне нравится ухаживать за растениями и замечать первые признаки весны."},
 stories:{name:"Рассказы путников",line:"Люблю слушать чужие истории. У каждого путника есть что рассказать."},
 art:{name:"Рисование",line:"Иногда зарисовываю знакомые улицы и виды за городом."}
});
const ids=Object.keys(interests);
export function temperamentFor(npc){
 const old=[...npc.id].reduce((n,c)=>(n*31+c.charCodeAt(0))>>>0,0);
 return personalities[individualDialogue[npc.id]?.personality||keys[old%keys.length]];
}
const profiles=new Map(npcs.map(n=>{
 const first=hash(n.id+":hobby")%ids.length,second=(first+1+hash(n.id+":second")%(ids.length-1))%ids.length;
 return [n.id,Object.freeze({personality:temperamentFor(n).name,interests:Object.freeze([ids[first],ids[second]]),goal:["Собрать собственную летопись","Улучшить мастерство","Увидеть соседнее владение","Помочь своему поселению"][hash(n.id+":goal")%4]})];
}));
export const lifeProfile=npc=>profiles.get(npc?.id)||null;
export function leisureActivity(npc,now){
 const p=lifeProfile(npc);if(!p)return null;
 return interests[p.interests[(worldDay(now)+hash(npc.id))%2]].name;
}
export function npcMood(npc,now,motion,progress=[]){
 const place=motion?.place||npc.place,s=npcSchedule(npc,now),weather=regionalClimate(now,place),event=eventAt(place,now);
 if(!s.available&&!motion?.travelling)return {name:"Отдыхает",reason:"Время отдыха"};
 if(motion?.travelling)return {name:"Сосредоточен",reason:"Путешествие"};
 const completed=progress.some(p=>p.id.startsWith(weather.region+"~")&&p.count>=p.goal);
 if(completed)return {name:"Воодушевлён",reason:"Общее событие завершено"};
 if(event?.type==="shortage")return {name:"Озабочен",reason:event.title};
 if(["fair","festival","harvest"].includes(event?.type))return {name:"Радостен",reason:event.title};
 if(motion?.social)return {name:"Доволен",reason:"Встреча с близкими"};
 if(weather.weather==="Северный ветер"||weather.weather==="Дождь")return {name:"Задумчив",reason:weather.weather};
 return {name:["Спокоен","Доволен","Сосредоточен"][hash(npc.id+":"+worldDay(now))%3],reason:"Повседневные дела"};
}
// Social ties are calculated from scheduled free-time meetings over a bounded 14-day window.
export function relationStrength(npc,other,kind,now,motionFor){
 const day=worldDay(now),family=kind!=="Друг";let meetings=0;
 for(let d=Math.max(0,day-13);d<=day;d++){
  const t=d*1440000+(family?20:21)*60000+59000;
  if(t>now)continue;
  const a=motionFor(npc,t),b=motionFor(other,t);
  if(a.place===b.place&&a.place&&a.social===(family?"family":"friend")&&b.social===a.social)meetings++;
 }
 const score=Math.min(100,(family?55:30)+meetings*3);
 return {meetings,score,label:score>=70?"Крепкая связь":score>=45?"Близкие отношения":"Поддерживают общение"};
}
export function rememberNpcAction(m,type,now,topic){
 const history=Array.isArray(m.history)?m.history:[];
 const key=type==="npc-deliver"?"help":type==="npc-accept"?"promise":"talk";
 const entry={kind:key,day:worldDay(now),time:now,topic:typeof topic==="string"?topic:null};
 // One entry per topic per day; bounded, even if an interaction is repeated.
 if(!history.some(x=>x.kind===entry.kind&&x.day===entry.day&&x.topic===entry.topic))m.history=[...history,entry].slice(-12);
 return m;
}
export function acquaintanceSummary(hero,npc){
 const m=memoryFor(hero,npc.id),history=Array.isArray(m.history)?m.history:[];
 return {meetings:m.meetings||0,trust:m.trust||0,history,helped:m.task==="done",lastDay:m.lastDay};
}
