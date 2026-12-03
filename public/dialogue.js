import {lifeProfile,interests,temperamentFor} from "./npc-life.js";
import {personalities,roleDialogue,localStories,individualDialogue} from "./data/npcs/dialogue.js";
import {city,location,holdReputation} from "./world.js";
import {skillValue} from "./character.js";
import {npcReply,memoryFor,npcTask} from "./npcs.js";
import {professionDialogue} from "./data/npcs/population.js";
import {householdFor,friendFor} from "./households.js";
import {eventAt} from "./world-events.js";
import {npcMotion} from "./npc-movement.js";
import {rumoursAt,rumourText} from "./rumours.js";
export const DIALOGUE_NODES=Object.freeze(["root","profession","advice","local","story","values","helpful","independent","trust","reputation","speech","task","family","friend","news","rumours","recognition","interests","plans"]);
export const personalityFor=temperamentFor;
export function dialogueState(hero,npc){
 const old=memoryFor(hero,npc.id).dialogue||{};
 return {node:DIALOGUE_NODES.includes(old.node)?old.node:"root",stance:["helpful","independent"].includes(old.stance)?old.stance:null,clue:localStories[npc.place]?.[1]===old.clue?old.clue:null,seen:Array.isArray(old.seen)?old.seen.filter(n=>DIALOGUE_NODES.includes(n)).slice(-12):[]};
}
function option(id,label,to,locked=null){return {id,label,to,locked};}
export function dialogueView(hero,npc,now=Date.now()){
 const m=memoryFor(hero,npc.id),state=dialogueState(hero,npc),p=personalityFor(npc),role=roleDialogue[npc.role]||professionDialogue[npc.role],story=localStories[npc.place];
 const rep=holdReputation(hero,city(npc.place)?npc.place:location(npc.place)?.hold);
 const speech=skillValue(hero,"speech");
 const choices=[],add=(...args)=>choices.push(option(...args));
 let line="",news=null,rumour=null;
 switch(state.node){
  case "root":
   line=m.trust>=10?"Друг, рад нашей новой встрече.":m.meetings>0?"С возвращением, путник. "+p.patient:p.welcome;
   add("profession",role[0],"profession");add("local",(npc.travel||npc.migration)?"Расскажи о родных местах":"Расскажи о здешних местах","local");add("values","Что ты ценишь в людях?","values");
   add("trust","Можем поговорить откровенно?","trust",m.trust<5?"Доверие 5":null);
   add("reputation","Что говорят о моих заслугах?","reputation",rep<5?"Репутация владения 5":null);
   add("speech","Поделись особым советом","speech",speech<30?"Красноречие 30":null);
   add("interests","Чем увлекаешься?","interests");add("plans","О чём мечтаешь?","plans",m.trust<5?"Доверие 5":null);
   add("news","Что нового в поселении?","news");
   add("rumours","Какие вести из других владений?","rumours");
   if(m.meetings>0)add("recognition","Помнишь нашу прошлую встречу?","recognition");
   if(householdFor(npc.id))add("family","Расскажи о семье","family");
   if(friendFor(npc.id))add("friend","Кого ты знаешь в поселении?","friend");
   if(npcTask(npc))add("task","Обсудим твою просьбу","task");
   break;
  case "profession":line=individualDialogue[npc.id]?.line||role[1];add("advice",role[2],"advice");break;
  case "advice":line=role[3];break;
  case "local":line=((npc.travel||npc.migration)?"У моего родного поселения много историй. ":"У нашего поселения много историй. ")+(story?"Особенно часто вспоминают место под названием «"+story[0]+"».":"Спроси местных о дороге.");if(story)add("story","Расскажи подробнее","story");break;
  case "story":line=story?.[2]||p.patient;break;
  case "values":line=state.stance?"Помню наш разговор о том, что для тебя важно.":p.respect;if(!state.stance){add("helpful","Мне важно помогать жителям","helpful");add("independent","Я предпочитаю собственный путь","independent");}else add("recall","Напомни о нашем разговоре",state.stance);break;
  case "helpful":line="Добрые дела остаются в памяти. Спасибо, что считаешь это важным.";break;
  case "independent":line="Понимаю. У каждого свой путь, и его нужно выбирать самому.";break;
  case "trust":line=state.stance==="helpful"?"Ты не раз проявлял внимание к нашим заботам. "+role[3]:state.stance==="independent"?"Ты ценишь самостоятельность. "+p.patient:"Мы уже знакомы достаточно хорошо. "+role[3];break;
  case "reputation":line="О твоих делах во владении уже знают. Надеюсь, ты сохранишь доброе имя.";break;
  case "speech":line="Ты умеешь внимательно слушать. "+role[3];break;
  case "family":{const home=householdFor(npc.id);line=home?"Мой дом — «"+home.name+"». Вместе со мной там живут "+home.members.filter(n=>n.id!==npc.id).map(n=>n.name).join(", ")+". Мы стараемся помогать друг другу.":"Я привык жить самостоятельно.";break;}
  case "friend":{const friend=friendFor(npc.id);line=friend?"Мой давний друг — "+friend.name+". Иногда встречаемся после работы.":"В поселении много знакомых лиц.";break;}
  case "news":{const place=npcMotion(npc,now).place;news=place?eventAt(place,now):null;line=news?news.news:"Пока всё спокойно. У каждого свои повседневные заботы.";break;}
  case "rumours":{const place=npcMotion(npc,now).place;rumour=place?rumoursAt(place,now)[0]||null:null;line=rumour?rumourText(rumour,now):"Пока не слышал свежих вестей от прибывших путников. Спроси позже, когда придут новые обозы.";break;}
  case "recognition":line=m.task==="done"?"Конечно. Помню, как ты помог с припасами, "+hero.name+".":m.task==="active"?"Помню нашу договорённость о припасах. Рад видеть тебя снова.":m.trust>=5?"Мы уже хорошо знакомы, "+hero.name+". "+p.patient:"Да, мы уже встречались. "+p.patient;break;
  case "interests":line=lifeProfile(npc).interests.map(id=>interests[id].line).join(" ");break;
  case "plans":line="У меня есть одна цель: "+lifeProfile(npc).goal.toLowerCase()+". Надеюсь, однажды получится.";break;
  case "task":line=npcReply(npc,m,"work");break;
 }
 if(state.node!=="root")add("back","Вернуться к темам разговора","root");
 return {state,line,choices,news,rumour,personality:p.name,clueName:state.clue?location(state.clue)?.name:null};
}
export function dialogueTransition(hero,npc,choice,now=Date.now()){
 const view=dialogueView(hero,npc,now),opt=view.choices.find(c=>c.id===choice);
 if(!opt||opt.locked)return null;
 const next={...view.state,node:opt.to,seen:[...new Set([...view.state.seen,opt.to])].slice(-12)};
 let bonus=0;
 if((opt.id==="helpful"||opt.id==="independent")&&!next.stance){next.stance=opt.id;bonus=opt.id==="helpful"?1:0;}
 if(opt.id==="story"&&localStories[npc.place])next.clue=localStories[npc.place][1];
 return {next,bonus};
}
