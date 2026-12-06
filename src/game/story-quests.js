import {storyById,storyRecord,storyStage,storyRoute,storyReady,storyContact,storyUnlocked} from "../../public/story-quests.js";
import {memoryFor} from "../../public/npcs.js";
import {check,log} from "./core.js";
export function storyAction(h,a,now){
 if(!["story-start","story-advance"].includes(a.type))return null;
 const q=typeof a.quest==="string"&&storyById(a.quest);check(q,"Задание не найдено.",409);
 const old=storyRecord(h,q);
 if(a.type==="story-start"){
  check(!old&&storyUnlocked(h,q)&&storyContact(h,q.first.npc,now),"Поговори с автором поручения. Задание можно принять один раз.",409);
  h.storyProgress||={};h.storyProgress[q.id]={status:"active",stage:0,route:null,started:now,history:[]};log(h,now,"Принято: "+q.title);return h;
 }
 const s=storyStage(q,old);check(s&&a.stage===old.stage,"Этап изменился или задание завершено.",409);
 check(storyContact(h,s.npc,now),"Поговори с нужным жителем.",409);
 check(storyReady(h,s),"Сначала выполни цель этапа.",409);
 const r={...old,history:[...old.history]};
 if(q.branches.length&&r.stage===0){check(q.branches.some(b=>b.id===a.choice),"Выбери дальнейший путь.",409);r.route=a.choice;}
 else check(a.choice==null,"На этом этапе нет выбора.",409);
 if(s.kind==="supply")h.inventory[s.target]-=s.count;
 r.history.push({stage:r.stage,title:s.title,time:now});
 const m={...memoryFor(h,s.npc)};m.trust=Math.min(20,m.trust+1);h.npcMemory||={};h.npcMemory[s.npc]=m;
 if(!q.branches.length||r.stage===2){const reward=storyRoute(q,r)||q;r.status="done";r.finished=now;h.gold+=reward.gold;h.xp+=reward.xp;log(h,now,"Завершено: "+q.title+" · "+reward.ending);}
 else {r.stage++;log(h,now,"Этап завершён: "+s.title);}
 h.storyProgress[q.id]=r;
 if(r.status==="done"&&q.id==="forgotten-legacy"){const ally=r.route==="council"?"dragonbridge-archive-witness":"winterhold-archive-keeper";const memory={...memoryFor(h,ally)};memory.trust=Math.min(20,memory.trust+4);h.npcMemory[ally]=memory;}
 if(r.status==="done"&&q.next&&!h.storyProgress[q.next]){const next=storyById(q.next);if(next&&storyUnlocked(h,next)){h.storyProgress[next.id]={status:"active",stage:0,route:null,started:now,history:[]};log(h,now,"Принято: "+next.title);}}
 return h;
}
