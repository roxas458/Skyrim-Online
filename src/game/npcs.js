import {rememberNpcAction} from "../../public/npc-life.js";
import {improveSkill} from "../../public/character.js";
import {currentLocation} from "../../public/world.js";
import {npcById,memoryFor,npcTask,topics,worldDay} from "../../public/npcs.js";
import {npcMotion} from "../../public/npc-movement.js";
import {interactionState} from "../../public/proximity.js";
import {availableCount} from "../../public/settlements.js";
import {dialogueTransition} from "../../public/dialogue.js";
import {legendReportFor,rememberLegendReport} from "../../public/dragonborn-reports.js";
import {check,log} from "./core.js";
export function npcAction(h,action,now){
 const t=action.type;
 if(!["npc-talk","npc-accept","npc-deliver","npc-dialogue"].includes(t))return null;
 const npc=typeof action.npc==="string"&&npcById(action.npc);
 check(npc,"Житель не найден.");
 const motion=npcMotion(npc,now);
 check(!motion.travelling,"Житель сейчас в дороге. Встреться с ним после прибытия.",409);
 check(!h.journey&&currentLocation(h)?.id===motion.place,"Житель сейчас в другом поселении.",409);
 check(motion.available,"Житель сейчас отдыхает. Возвращайся позже.",409);
 check(interactionState(h,npc,now,motion).canTalk,"Подойди ближе к жителю.",409);
 const m={...memoryFor(h,npc.id)};
 if(t==="npc-dialogue"){
  check(typeof action.choice==="string","Неизвестный ответ.");
  const result=dialogueTransition(h,npc,action.choice,now);
  check(result,"Этот ответ сейчас недоступен. Вернись к темам разговора.",409);
  const day=worldDay(now);
  if(m.lastDay!==day){m.meetings++;m.trust=Math.min(20,m.trust+1);m.lastDay=day;}
  m.dialogue=result.next;m.trust=Math.min(20,m.trust+result.bonus);
  if(result.next.node==="dragonborn")rememberLegendReport(h,npc,legendReportFor(npc,motion.place,now),now);
  if(result.learnedCounsel){improveSkill(h,"speech");log(h,now,"Получен совет от "+npc.name);}
  if(result.next.clue!==memoryFor(h,npc.id).dialogue?.clue&&result.next.clue)log(h,now,"Получена наводка от "+npc.name);
 }else if(t==="npc-talk"){
  check(typeof action.topic==="string"&&Object.hasOwn(topics,action.topic),"Неизвестная тема разговора.");
  const day=worldDay(now);
  if(m.lastDay!==day){m.meetings++;m.trust=Math.min(20,m.trust+1);m.lastDay=day;}
  m.lastTopic=action.topic;
 }else{
  const task=npcTask(npc);check(task,"У жителя нет поручения.");
  check(m.meetings>0,"Сначала познакомься с жителем.",409);
  if(t==="npc-accept"){
   check(!m.task,"Поручение уже принято или выполнено.",409);
   m.task="active";log(h,now,"Принята просьба: "+npc.name);
  }else{
   check(m.task==="active","Нет активного поручения.",409);
   check(availableCount(h,task.item)>=task.quantity,"Не хватает припасов.",409);
   h.inventory[task.item]-=task.quantity;h.gold+=task.gold;h.xp+=task.xp;
   m.task="done";m.trust=Math.min(20,m.trust+5);m.lastTopic="work";
   log(h,now,"Выполнена просьба: "+npc.name);
  }
 }
 rememberNpcAction(m,t,now,t==="npc-dialogue"?m.dialogue.node:t==="npc-talk"?m.lastTopic:null);
 h.npcMemory||={};h.npcMemory[npc.id]=m;
 return h;
}
