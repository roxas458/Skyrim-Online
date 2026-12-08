import {publicConversation} from "./settlement-routines.js";
import {factionConversationLines} from "./faction-schedule.js";
import {distance,location} from "./world.js";
import {interiorDistance} from "./interiors.js";
import {npcMotion,npcsPresent} from "./npc-movement.js";
import {householdFor,friendFor} from "./households.js";
import {lifeProfile,interests,temperamentFor} from "./npc-life.js";
import {personalities,roleDialogue} from "./data/npcs/dialogue.js";
import {culturalTopics,responses,roleQuestions,eventReplies} from "./data/npcs/dynamic-conversations.js";
import {voiceStyle} from "./ambient-dialogue.js";
import {roles} from "./npcs.js";
import {eventAt} from "./world-events.js";
import {rumoursAt} from "./rumours.js";
import {regionalClimate} from "./regional-weather.js";
import {localProfile} from "./location-development.js";
import {nameHash} from "./data/tamriel-names.js";
import {HEAR_RADIUS} from "./proximity.js";
// The world clock, not the listener or random browser state, determines every exchange.
export const CONVERSATION_SLOT=30000,TURN_MS=6000,PAIR_RADIUS=.28;
const eligible=m=>m?.place&&m.available&&m.visible&&!m.travelling&&!m.moving;
const room=m=>m.interior?.building||null;
export function speakersNear(a,b,radius=PAIR_RADIUS){
 if(!eligible(a)||!eligible(b)||a.place!==b.place||room(a)!==room(b))return false;
 return (a.interior?interiorDistance(a.interior.position,b.interior.position)/100:distance(a.position,b.position))<=radius;
}
function relationship(a,b){
 const h=householdFor(a.id);return h&&h===householdFor(b.id)?"family":friendFor(a.id)?.id===b.id?"friend":"neighbour";
}
const pick=(xs,n)=>xs[n%xs.length];
const personality=n=>Object.keys(personalities).find(k=>personalities[k]===temperamentFor(n))||"reserved";
function makeLines(a,b,place,start,rel,context){
 if(rel==="civic"||rel==="visitor"){const topic=rel==="visitor"?"visitor:"+place:"civic:"+context;return {topic,lines:publicConversation(context,rel==="visitor",start).map((text,i)=>{const n=i%2?b:a;const {rate,pitch}=voiceStyle(n);return {npc:n.id,name:n.name,text,topic,rate,pitch};})};}
 if(rel==="faction"){const topic="faction:"+a.guildMember;return {topic,lines:factionConversationLines(a.guildMember,start).map((text,i)=>{const n=i%2?b:a;return {npc:n.id,name:n.name,text,topic,...voiceStyle(n)};})};}
 const seed=nameHash(a.id+":"+b.id+":"+start),p=lifeProfile(b),r=roleDialogue[b.role],culture=culturalTopics[b.race],event=eventAt(place,start),rumour=rumoursAt(place,start)[0],weather=regionalClimate(start,place),profile=localProfile(place);
 const answer=responses[personality(a)],end=responses[personality(b)][1],choices=[];
 if(rel==="family")choices.push(["family","Увидимся сегодня у общего очага, "+b.name+"?", "Да. Надо ещё обсудить наши домашние дела.", "Хорошо, дождёмся остальных.",end]);
 if(rel==="acquaintance")choices.push(["acquaintance","Есть минутка побеседовать, "+b.name+"?","Конечно. Хорошо иногда отложить дела и поговорить с соседями.",answer[0],end]);
 if(rel==="friend")choices.push(["friend","Давно не было времени спокойно поговорить, "+b.name+". Как дела?", "Потихоньку. Есть несколько дел, которые хочется закончить.",answer[0],end]);
 if(event)choices.push(["event:"+event.id,"Слышал о событии «"+event.title+"»?",event.news,eventReplies[event.type]||answer[0],end]);
 if(rumour)choices.push(["rumour:"+rumour.id,"Какие вести привезли путники?","Из поселения "+(location(rumour.origin)?.name||rumour.origin)+" пришли вести: "+rumour.title.toLowerCase()+".",rumour.end<=start?"Об этом событии всё ещё рассказывают.":"Интересно, как там идут дела теперь.",end]);
 choices.push(["profession:"+b.role,roleQuestions[b.role]||r?.[0]||"Как продвигаются твои дела?",b.task?b.bio:r?.[1]||roles[b.role].bio,b.task?answer[0]:r?.[3]||answer[0],end]);
 if(p){const hobby=pick(p.interests,seed);choices.push(["interest:"+hobby,"Чем занимаешься, когда есть свободное время?",interests[hobby].line,answer[0],end]);choices.push(["goal:"+b.id,"Есть ли у тебя планы на будущее?","Хочу "+p.goal.toLowerCase()+".",answer[0],end]);}
 if(culture)choices.push(["culture:"+b.race,"О чём любишь читать или слушать рассказы?",culture[1],culture[2],end]);
 if(profile)choices.push(["local:"+place,"Что интересного знаешь об этом месте?",profile.story,answer[0],end]);
 choices.push(["weather","Как тебе сегодняшняя погода?",weather.weather+". "+(weather.temperature<0?"Хочется поскорее согреться у очага.":"Надо пользоваться временем, пока можно заниматься делами."),answer[0],end]);
 const [topic,...texts]=pick(choices,seed);return {topic,lines:texts.map((text,i)=>{const n=i%2?b:a;const {rate,pitch}=voiceStyle(n);return {npc:n.id,name:n.name,text,topic,rate,pitch};})};
}
// At most 4 disjoint exchanges per settlement per slot, no global per-frame scan.
const cache=new Map();
export function scheduledConversations(place,now){
 if(!place||!Number.isFinite(now))return [];
 const start=Math.floor(now/CONVERSATION_SLOT)*CONVERSATION_SLOT,key=place+":"+start;
 if(cache.has(key))return cache.get(key);
 const entries=npcsPresent(place,start).map(npc=>({npc,m:npcMotion(npc,start)})).filter(e=>eligible(e.m)).sort((a,b)=>a.npc.id.localeCompare(b.npc.id));
 const pairs=[];
 for(let i=0;i<entries.length;i++)for(let j=i+1;j<entries.length;j++){
  const a=entries[i],b=entries[j];if(!speakersNear(a.m,b.m))continue;
  const am=a.m.socialMeeting,bm=b.m.socialMeeting,planned=am?.phase==="talk"&&bm?.phase==="talk"&&am.id===bm.id&&am.partner===b.npc.id;
  if((am||bm)&&!planned)continue;
  const faction=a.m.faction&&b.m.faction&&a.m.faction.guild===b.m.faction.guild&&a.m.faction.id===b.m.faction.id&&["meal","meeting","study","shelter"].includes(a.m.faction.id);
  const civic=a.m.civic&&b.m.civic&&a.m.civic.id===b.m.civic.id,visitor=room(a.m)&&a.m.guest!==b.m.guest&&!!(a.m.civic||b.m.civic);
  const rel=planned?"acquaintance":faction?"faction":visitor?"visitor":civic?"civic":relationship(a.npc,b.npc),score=nameHash(a.npc.id+":"+b.npc.id+":"+start);
  pairs.push({a,b,rel,score,planned,context:a.m.civic?.kind||b.m.civic?.kind});
 }
 pairs.sort((a,b)=>Number(b.planned)-Number(a.planned)||Number(b.rel==="faction")-Number(a.rel==="faction")||Number(b.rel==="visitor")-Number(a.rel==="visitor")||Number(b.rel==="civic")-Number(a.rel==="civic")||b.score-a.score||a.a.npc.id.localeCompare(b.a.npc.id)||a.b.npc.id.localeCompare(b.b.npc.id));
 const used=new Set(),out=[];
 for(const pair of pairs){
  const {a,b,rel,score}=pair;if(used.has(a.npc.id)||used.has(b.npc.id))continue;
  used.add(a.npc.id);used.add(b.npc.id);
  const [first,second]=score%2?[a,b]:[b,a],content=makeLines(first.npc,second.npc,place,start,rel,pair.context);
  const id=place+":"+start+":"+a.npc.id+":"+b.npc.id;
  out.push(Object.freeze({id,place,start,end:start+4*TURN_MS,room:room(a.m),relationship:rel,speakers:Object.freeze([first.npc.id,second.npc.id]),topic:content.topic,lines:Object.freeze(content.lines.map(Object.freeze))}));
  if(out.length>=4)break;
 }
 const result=Object.freeze(out);cache.set(key,result);
 if(cache.size>64)cache.delete(cache.keys().next().value);
 return result;
}
export function audibleConversation(conversations,entries,now){
 const candidates=[];
 for(const c of conversations){
  if(now<c.start||now>=c.end)continue;
  const pair=c.speakers.map(id=>entries.find(e=>e.npc.id===id&&e.range<=HEAR_RADIUS));
  if(!pair.every(Boolean))continue;
  if(room(pair[0].motion)!==c.room||room(pair[1].motion)!==c.room||!speakersNear(pair[0].motion,pair[1].motion,.32))continue;
  const index=Math.floor((now-c.start)/TURN_MS),line=c.lines[index],entry=pair.find(e=>e.npc.id===line.npc);
  candidates.push({conversation:c,index,line,entry,range:Math.max(...pair.map(e=>e.range)),until:c.start+(index+1)*TURN_MS});
 }
 return candidates.sort((a,b)=>a.range-b.range||a.conversation.id.localeCompare(b.conversation.id))[0]||null;
}
