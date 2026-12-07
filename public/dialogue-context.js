import {guilds,guildRecord,guildRank} from "./data/guilds.js";
import {justiceRecord} from "./data/justice.js";
import {storyQuests,storyRecord,storyRoute,storyEnding} from "./story-quests.js";
import {memoryFor,npcById,worldDay} from "./npcs.js";
import {location,city,holdReputation} from "./world.js";
import {skillValue} from "./character.js";
import {temperamentFor,npcMood} from "./npc-life.js";
import {npcMotion} from "./npc-movement.js";
export const counselKinds=Object.freeze(["local","craft","lore"]);
export const counselLabels=Object.freeze({local:"Дела владения",craft:"Ремесло и торговля",lore:"Предания и учёба"});
const counselReplies=Object.freeze({
 local:["Не забывай о маленьких поселениях. Их истории столь же важны, как летописи ярлов.","Лучший способ узнать владение — выслушать жителей разных деревень."],
 craft:["Внимание к работе других мастеров помогает учиться терпению.","Хороший мастер ценит не только результат, но и время, затраченное на обучение."],
 lore:["Сравнивай разные рассказы об одном событии: память каждого человека хранит лишь часть истории.","Не всякая старая книга отвечает на все вопросы. Записывай собственные наблюдения."]
});
export function dialogueContext(h,npc,now){
 const hold=city(npc.place)?npc.place:location(npc.place)?.hold,justice=justiceRecord(h,hold),m=memoryFor(h,npc.id),reputation=holdReputation(h,hold);
 const memberships=guilds.filter(g=>guildRecord(h,g.id)).map(g=>({id:g.id,name:g.name,rank:guildRank(h,g),local:g.city===hold}));
 const stories=storyQuests.filter(q=>{
  const r=storyRecord(h,q);if(r?.status!=="done")return false;
  const branch=storyRoute(q,r);
  return [q.first,branch?.stage,q.last].filter(Boolean).some(s=>s.npc===npc.id||npcById(s.npc)?.place===npc.place);
 }).map(q=>({id:q.id,title:q.title,choice:storyRoute(q,storyRecord(h,q))?.label||null,ending:storyEnding(q,storyRecord(h,q))}));
 const speech=skillValue(h,"speech"),p=temperamentFor(npc),mood=npcMood(npc,now,npcMotion(npc,now));
 // Visible deterministic difficulty. Trust and completed local service lower the threshold.
 const threshold=Math.max(15,35+(p.name==="Сдержанный"?5:p.name==="Приветливый"?-5:0)-Math.min(10,Math.floor(m.trust/2))-Math.min(5,Math.floor(Math.max(0,reputation)/5))+(justice.bounty>0?5:0));
 return {hold,justice,reputation,memberships,stories,speech,threshold,mood,trust:m.trust};
}
export function counselReply(npc,kind){const list=counselReplies[kind];if(!list)return "";return list[[...npc.id].reduce((n,c)=>n+c.charCodeAt(0),0)%list.length];}
export function counselRecords(h){
 return Object.entries(h?.npcMemory||{}).flatMap(([id,m])=>{
 const npc=npcById(id);if(!npc)return [];
 return Object.entries(m.dialogue?.counsel||{}).filter(([kind,r])=>counselKinds.includes(kind)&&Number.isFinite(r?.time)).map(([kind,r])=>({npc:id,name:npc.name,kind,time:r.time,text:counselReply(npc,kind)}));
 }).sort((a,b)=>b.time-a.time||a.npc.localeCompare(b.npc)).slice(0,40);
}
