import {provinceNpcMarkup} from "./province-view.js";
import {factionPresence} from "../war-immersion.js";
import {residentEquipmentMarkup} from "../npc-equipment.js";
import {conversationMarkup} from "./immersive-dialogue.js";
import {localFollowers} from "./follower-view.js";
import {npcStoryPanel} from "./story-view.js";
import {npcRegionalLore} from "./regional-lore-view.js";
import {npcLifePanel} from "./npc-life-view.js";
import {regionalNews} from "../civic-world.js";
import {npcsAt,npcById,npcSchedule,memoryFor,trustName,roles,topics,npcTask,npcReply,npcs} from "../npcs.js";
import {currentLocation,location,climate,formatTravel,races} from "../world.js";
import {availableCount} from "../settlements.js";
import {npcMotion,npcsPresent} from "../npc-movement.js";
import {advancedDialogue,dialogueJournal} from "./dialogue-view.js";
import {residentPortrait,populationPage,residentFilters,residentPagination} from "./population-view.js";
import {familyPanel} from "./household-view.js";
import {interactionState,TALK_RADIUS} from "../proximity.js";
import {buildingById,sameRoom} from "../interiors.js";
const timeText=n=>String(n).padStart(2,"0")+":00";
export function tripDetails(npc,m,esc,btn){
 if(!m.trip)return "";
 const t=m.trip,direction=t.stage==="return"?[t.to,t.from]:[t.from,t.to];
 const titles={home:"Дома",outbound:"В пути",visit:"Гостит",return:"Возвращается домой"};
 const next={home:"До отправления",outbound:"До прибытия",visit:"До обратного пути",return:"До возвращения"};
 return '<div class="npc-trip"><div class="kicker">'+(t.migration?"Сезонная работа":t.mode==="wilderness"?"Путешествие по местности":"Путешествие")+' · '+esc(titles[t.stage])+'</div><h3>'+esc(location(direction[0]).name)+' → '+esc(location(direction[1]).name)+'</h3><p>'+esc(t.purpose)+'</p><p class="npc-route-text">'+esc((t.stage==="return"?[...t.route].reverse():t.route).map(id=>location(id).name).join(" · "))+'</p><div class="row"><span>'+next[t.stage]+'</span><b>'+formatTravel(t.nextIn/1000)+'</b></div><div class="dlg-actions">'+btn("Найти на карте","npc-locate:"+npc.id)+btn("Место назначения","locate:"+direction[1])+'</div></div>';
}
export function npcDialog(key,{hero,now,esc,btn,shell,notify,show,roadProgress=[],civilWar=null}){
 const place=currentLocation(hero);
 if(!place)return notify("Сначала доберись до поселения.",true);
 const time=now();
 if(key==="npc-list"||key.startsWith("npc-list:")){
  const list=npcsPresent(place.id,time),home=npcsAt(place.id),away=home.filter(n=>!list.includes(n));
  if(!list.length&&!away.length)return notify("Здесь нет жителей.",true);
  const [,role="all",index="0"]=key.split(":"),page=populationPage(list,role,Number(index));
  shell("Жители · "+place.name,'<div class="npc-world-clock"><span>Местное время</span><strong>'+timeText(climate(time).hour)+'</strong><span>'+list.length+' сейчас в поселении</span></div>'+residentFilters(page,esc,btn)+'<div class="npc-list">'+page.items.map(n=>{
   const s=npcMotion(n,time),m=memoryFor(hero,n.id),near=interactionState(hero,n,time,s).canTalk;
   return '<button class="npc-row" data-do="npc:'+n.id+'">'+residentPortrait(n,esc)+'<span class="npc-info"><b>'+esc(n.name)+'</b><small>'+esc(Number.isInteger(n.race)?races[n.race][0]+" · ":"")+esc(n.migration?(s.guest?"Сезонный работник · "+roles[n.role].name:roles[n.role].name):n.travel?(n.wildernessResident?roles[n.role].name:s.guest?"Гость":"Путешественник"):roles[n.role].name)+' · '+esc(s.location)+'</small><small>'+esc(s.activity)+(n.role==="guard"&&!s.travelling&&factionPresence(civilWar,s.place)?' · '+esc(factionPresence(civilWar,s.place).label):"")+'</small></span><span class="npc-status '+(s.available?"available":"")+'">'+(s.available?(near?"Рядом · "+esc(trustName(m.trust)):"Подойти"):"Отдыхает")+'</span></button>';
  }).join("")+'</div>'+residentPagination(page,btn)+localFollowers(hero,time,esc,btn)+(away.length?'<h3>В отъезде · '+away.length+'</h3>'+away.map(n=>{const m=npcMotion(n,time);return '<div class="row"><span>'+esc(n.name)+' · '+esc(m.location)+'</span>'+btn("Найти","npc-map:"+n.id)+'</div>';}).join(""):"")+'<div class="dlg-actions">'+btn("Обновить список","npc-list")+btn("Закрыть","close")+'</div>',"Живой мир");
  return;
 }
 const [kind,id]=key.split(":");
 const npc=npcById(id);
 if(!npc)return notify("Житель не найден.",true);
 const s=npcMotion(npc,time),m=memoryFor(hero,npc.id),task=npcTask(npc),proximity=interactionState(hero,npc,time,s);
 if(s.place!==place.id)return npcMapDialog(npc.id,{hero,now,esc,btn,shell,notify,show,roadProgress,civilWar});
 if(proximity.canTalk&&kind!=="npc-details"){const mode=kind==="npc-quick-view"?"quick":kind==="npc-province"?"province":"main";return shell(npc.name,conversationMarkup(hero,npc,s,time,esc,mode,civilWar),place.name);}
 let body='<div class="npc-dossier">'+residentPortrait(npc,esc,true)+'<div><div class="kicker">'+esc(roles[npc.role].name+(Number.isInteger(npc.race)?" · "+races[npc.race][0]:""))+'</div>'+(npc.canonical?'<small class="npc-canon-label">Персонаж Skyrim · адаптированная роль</small>':'')+'<p>'+esc(npc.bio||roles[npc.role].bio)+'</p><small>'+esc(s.location)+' · '+esc(s.activity)+'</small></div></div><div class="npc-trust"><span>Отношения · '+esc(trustName(m.trust))+'</span><span>'+m.trust+' / 20</span><div><i style="width:'+m.trust*5+'%"></i></div></div>';
 body+=npcLifePanel(hero,npc,s,time,roadProgress,esc)+tripDetails(npc,s,esc,btn)+familyPanel(npc,time,esc,btn)+residentEquipmentMarkup(npc,factionPresence(civilWar,s.place)?.control||"neutral",esc);
 if(!s.available)body+='<p>Сейчас житель отдыхает. В следующий раз будет доступен с '+timeText(s.until)+'.</p>';
 else if(!sameRoom(hero,s))body+='<p>Житель находится '+(s.interior?esc(buildingById(s.interior.building).name):"на улице")+'</p>'+(s.interior?btn("К зданию","building:"+s.interior.building):btn("Вернуться к выходу","interior-return")); 
 else if(!proximity.canTalk)body+='<div class="npc-proximity-note"><h3>Подойди ближе</h3><p>Разговор и передача предметов доступны только рядом с жителем.</p>'+(proximity.canApproach?btn("Подойти к жителю","npc-approach:"+npc.id,"btn"):"")+(hero.interior?btn("В помещение","interior-return"):btn("Найти на карте","npc-locate:"+npc.id))+'</div>';
 else {
  if(npc.role==="guard")body+='<div class="dlg-actions">'+btn("Законы и штрафы","justice-guard:"+npc.id,"btn")+'</div>';
  const news=regionalNews(s.place,time,roadProgress);
  if(news.shared)body+='<section class="living-news"><h3>Вести владения</h3><p>«'+esc(news.shared.complete?"Путники уже пополнили наши запасы. Спасибо всем, кто помог.":"На дороге собирают припасы: "+news.shared.title+".")+'»</p><p>'+esc(news.shared.title)+' · '+news.shared.count+'/'+news.shared.goal+'</p>'+btn("Узнать подробнее","road-event:"+news.shared.id)+(news.local?'<p>'+esc(news.local.title)+' — '+esc(news.local.text)+'</p>':"")+'</section>';
  body+=provinceNpcMarkup(civilWar,npc,s,esc,btn)+npcRegionalLore(npc,esc,btn)+npcStoryPanel(hero,npc,esc,btn)+'<div class="dlg-actions">'+btn("Вернуться к разговору","npc:"+npc.id,"btn")+'</div>';
  body+='<details class="npc-quick"><summary>Короткие вопросы</summary><div class="npc-speech">«'+esc(npcReply(npc,m,m.lastTopic||"greeting"))+'»</div><div class="npc-topics">'+Object.entries(topics).map(([id,name])=>btn(name,"npc-talk:"+npc.id+":"+id)).join("")+'</div></details>';
  if(task){
   body+='<div class="npc-task"><h3>'+esc(task.title)+'</h3><div class="row"><span>'+esc(task.name)+'</span><b>'+availableCount(hero,task.item)+' / '+task.quantity+'</b></div><p>Награда: '+task.gold+' септимов · '+task.xp+' опыта · +5 доверия</p>';
   if(m.task==="done")body+='<p>Поручение выполнено.</p>';
   else if(!m.meetings)body+='<p>Сначала познакомься с жителем.</p>';
   else if(m.task==="active")body+=availableCount(hero,task.item)>=task.quantity?btn("Передать припасы","npc-deliver:"+npc.id,"btn"):"<p>Принеси нужные припасы.</p>";
   else body+=btn("Принять поручение","npc-accept:"+npc.id,"btn");
   body+='</div>';
  }
 }
 if(npc.legacy&&proximity.canTalk)body+='<div class="dlg-actions">'+btn("Городское поручение","talk")+'</div>';
 body+='<div class="dlg-actions">'+btn("К списку жителей","npc-list")+'</div>';
 shell(npc.name,body,place.name+(s.guest&&npc.migration?" · Сезонный работник":s.guest?" · Гость":npc.travel?" · Путешественник":" · Житель"));
}
export function npcJournal(hero,esc,btn,now=Date.now){
 const entries=npcs.filter(n=>hero.npcMemory?.[n.id]?.meetings>0);
 return dialogueJournal(hero,npcs,location,esc,btn)+'<h3>Знакомства · '+entries.length+'</h3>'+(entries.length?entries.map(n=>{
 const m=memoryFor(hero,n.id),task=npcTask(n),motion=npcMotion(n,now());
 return '<div class="row"><span>'+esc(n.name)+' · '+esc(motion.place?location(motion.place).name:motion.location)+'</span><b>'+esc(trustName(m.trust))+'</b></div>'+(m.task&&task?'<p class="subtle">'+esc(task.title)+' · '+(m.task==="done"?"Выполнено":"Нужно: "+task.name+" × "+task.quantity)+'</p>':"")+'<div class="dlg-actions">'+btn("На карте",(n.travel||n.migration)?"npc-locate:"+n.id:"locate:"+n.place)+'</div>';
 }).join(""):"<p>Здесь появятся знакомые жители и их просьбы.</p>");
}

export function npcMapDialog(id,ctx){
 const {hero,now,esc,btn,shell,notify}=ctx,npc=npcById(id);
 if(!npc)return notify("Житель не найден.",true);
 const m=npcMotion(npc,now()),local=currentLocation(hero),proximity=interactionState(hero,npc,now(),m);
 if(m.place&&local?.id===m.place)return npcDialog("npc:"+id,ctx);
 const p=location(m.place||npc.place);
 const description=m.travelling?(m.camp?"Житель остановился на общем привале. Найди событие на карте, чтобы присоединиться к беседе.":m.fieldTrip?"Житель сейчас за пределами поселения. Поговорить можно после возвращения.":"Житель сейчас путешествует. Поговорить можно после прибытия."):"Чтобы поговорить с жителем, сначала доберись до поселения, где он находится.";
 shell(npc.name,'<div class="npc-dossier">'+residentPortrait(npc,esc,true)+'<div><div class="kicker">'+esc(npc.migration?"Сезонный работник · "+roles[npc.role].name:npc.travel&&!npc.wildernessResident?"Путешественник":roles[npc.role].name)+'</div><p>'+esc(npc.bio||roles[npc.role].bio)+'</p><small>'+esc(m.travelling?m.location:p.name+' · '+m.activity)+'</small></div></div>'+npcLifePanel(hero,npc,m,now(),ctx.roadProgress||[],esc)+tripDetails(npc,m,esc,btn)+familyPanel(npc,now(),esc,btn)+residentEquipmentMarkup(npc,factionPresence(ctx.civilWar,m.place)?.control||"neutral",esc)+'<p>'+description+'</p><div class="dlg-actions">'+(proximity.near&&hero?.journey?btn("Остановиться и поговорить","npc-interact:"+npc.id,"btn"):proximity.canApproach?btn("Подойти к жителю","npc-approach:"+npc.id,"btn"):!m.travelling?btn("К поселению","locate:"+p.id,"btn"):"")+btn("Закрыть","close")+'</div>',"Жители Скайрима");
}
