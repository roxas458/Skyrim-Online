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
 return [n.id,Object.freeze({personality:temperamentFor(n).name,interests:Object.freeze([ids[first],ids[second]]),goal:n.goal||["Собрать собственную летопись","Улучшить мастерство","Увидеть соседнее владение","Помочь своему поселению"][hash(n.id+":goal")%4]})];
}));
export const lifeProfile=npc=>profiles.get(npc?.id)||null;
export function leisureActivity(npc,now){
 const p=lifeProfile(npc);if(!p)return null;
 return interests[p.interests[(worldDay(now)+hash(npc.id))%2]].name;
}
export function npcMood(npc,now,motion,progress=[]){
 const place=motion?.place||npc.place,s=npcSchedule(npc,now),weather=regionalClimate(now,place),event=eventAt(place,now);
 if(!s.available&&!motion?.travelling)return {name:"Отдыхает",reason:"Время отдыха"};
 if(motion?.behavior){const b=motion.behavior;return {name:["alert","caution"].includes(b.id)?"Насторожен":b.id==="company"?"Доволен":b.id==="observe"?"Заинтересован":b.id==="weather"?"Сосредоточен":"Спокоен",reason:b.reason};}
 if(motion?.travelling)return {name:"Сосредоточен",reason:"Путешествие"};
 const completed=progress.some(p=>p.id.startsWith(weather.region+"~")&&p.count>=p.goal);
 if(completed)return {name:"Воодушевлён",reason:"Общее событие завершено"};
 if(event?.type==="shortage")return {name:"Озабочен",reason:event.title};
 if(["fair","festival","harvest"].includes(event?.type))return {name:"Радостен",reason:event.title};
 if(motion?.civic)return {name:"Доволен",reason:motion.civic.label};
 if(motion?.social)return {name:"Доволен",reason:motion.social==="acquaintance"?"Разговор со знакомым":"Встреча с близкими"};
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

 // Start at a full world-day boundary; old historical simulations stay reproducible.
export const LIVING_WORLD_EPOCH=Date.UTC(2026,11,7);
export const dailyActivities=Object.freeze({
 "night-rest":{label:"Отдыхает в тепле",venue:"public"},quiet:{label:"Отдыхает возле дома",venue:"outdoor"},observe:{label:"Наблюдает за животными",venue:"outdoor"},
 lore:{label:"Читает летописи",venue:"public"},nature:{label:"Гуляет на свежем воздухе",venue:"outdoor"},
 music:{label:"Слушает музыку у очага",venue:"public"},craft:{label:"Практикуется в ремесле",venue:"outdoor"},
 maps:{label:"Изучает карты и дороги",venue:"public"},garden:{label:"Ухаживает за растениями",venue:"outdoor"},
 stories:{label:"Слушает рассказы путников",venue:"public"},art:{label:"Зарисовывает окрестности",venue:"outdoor"},
 errands:{label:"Занимается хозяйственными делами",venue:"outdoor"},meal:{label:"Обедает в общественном заведении",venue:"public"},
 shelter:{label:"Греется у очага",venue:"public"},supplies:{label:"Готовит припасы",venue:"outdoor"},
 repair:{label:"Помогает местным мастерам",venue:"outdoor"},herbs:{label:"Собирает растения",venue:"outdoor"}
});
export function npcRoutine(npc,now,social=null){
 if(now<LIVING_WORLD_EPOCH||npc.travel||npc.migration||social)return null;
 const schedule=npcSchedule(npc,now);if(!schedule.available||schedule.activity===roles[npc.role].work)return null;
 const hour=Math.floor(now/60000)%24,day=worldDay(now),profile=lifeProfile(npc);if(!profile)return null;
 const roll=hash(npc.id+":"+day+":"+hour),weather=regionalClimate(now,npc.place),event=eventAt(npc.place,now);
 let id=profile.interests[(roll>>>3)%profile.interests.length];
 if(hour>=10&&hour<22){
  if(event?.type==="shortage"&&roll%3===0)id="supplies";
  else if(event?.type==="repairs"&&roll%3===0)id="repair";
  else if(event?.type==="herbal"&&roll%3===0)id="herbs";
  else if((hour===11||hour===17)&&roll%2===0)id="meal";
  else if(roll%5===0)id="errands";
  if(dailyActivities[id].venue==="outdoor"&&["Дождь","Лёгкий снег","Северный ветер"].includes(weather.weather))id="shelter";
 }else if(dailyActivities[id].venue==="public")id="errands";
 return {id,...dailyActivities[id],until:(Math.floor(now/60000)+1)*60000};
}
// Summaries are generated from the same authoritative clock and actual motion records.
export function dailyLifeSummary(residents){
 const activities=new Map(),groups=new Map(),examples=[];
 for(const {npc,motion} of residents){
  if(motion.moving||motion.travelling||!motion.available)continue;
  if(motion.routine){
   const {id,label}=motion.routine;const row=activities.get(id)||{id,label,count:0};
   row.count++;activities.set(id,row);
   if(examples.length<3)examples.push({id:npc.id,name:npc.name,activity:label,location:motion.location});
  }
  if(motion.social&&motion.socialAnchor){
   const key=motion.social+":"+motion.socialAnchor+":"+(motion.interior?.building||"outdoor");
   groups.set(key,(groups.get(key)||0)+1);
  }
 }
 return {activities:[...activities.values()].sort((a,b)=>b.count-a.count||a.id.localeCompare(b.id)),examples,
 gatherings:[...groups.values()].filter(n=>n>1).length,
 indoor:residents.filter(x=>x.motion.interior&&!x.motion.moving).length};
}
