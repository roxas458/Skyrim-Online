import {npcsAt,npcById,npcSchedule,memoryFor,trustName,roles,topics,npcTask,npcReply,npcs} from "../npcs.js";
import {currentLocation,location,climate} from "../world.js";
import {availableCount} from "../settlements.js";
import {npcMotion} from "../npc-movement.js";
import {advancedDialogue,dialogueJournal} from "./dialogue-view.js";
const timeText=n=>String(n).padStart(2,"0")+":00";
export function npcDialog(key,{hero,now,esc,btn,shell,notify,show}){
 const place=currentLocation(hero);
 if(!place)return notify("Сначала доберись до поселения.",true);
 const time=now();
 if(key==="npc-list"){
  const list=npcsAt(place.id);
  if(!list.length)return notify("Здесь нет постоянных жителей.",true);
  shell("Жители · "+place.name,'<div class="npc-world-clock"><span>Местное время</span><strong>'+timeText(climate(time).hour)+'</strong><span>'+list.length+' жителей</span></div><div class="npc-list">'+list.map(n=>{
   const s=npcMotion(n,time),m=memoryFor(hero,n.id);
   return '<button class="npc-row" data-do="npc:'+n.id+'"><span class="npc-seal">'+esc(n.name.slice(0,1))+'</span><span class="npc-info"><b>'+esc(n.name)+'</b><small>'+esc(roles[n.role].name)+' · '+esc(s.location)+'</small><small>'+esc(s.activity)+'</small></span><span class="npc-status '+(s.available?"available":"")+'">'+(s.available?esc(trustName(m.trust)):"Отдыхает")+'</span></button>';
  }).join("")+'</div><div class="dlg-actions">'+btn("Обновить список","npc-list")+btn("Закрыть","close")+'</div>',"Живой мир");
  return;
 }
 const npc=npcById(key.slice(4));
 if(!npc||npc.place!==place.id)return notify("Житель находится в другом поселении.",true);
 const s=npcMotion(npc,time),m=memoryFor(hero,npc.id),task=npcTask(npc);
 let body='<div class="npc-dossier"><span class="npc-seal large">'+esc(npc.name.slice(0,1))+'</span><div><div class="kicker">'+esc(roles[npc.role].name)+'</div><p>'+esc(npc.bio||roles[npc.role].bio)+'</p><small>'+esc(s.location)+' · '+esc(s.activity)+'</small></div></div><div class="npc-trust"><span>Отношения · '+esc(trustName(m.trust))+'</span><span>'+m.trust+' / 20</span><div><i style="width:'+m.trust*5+'%"></i></div></div>';
 if(!s.available)body+='<p>Сейчас житель отдыхает. В следующий раз будет доступен с '+timeText(s.until)+'.</p>';
 else {
  body+=advancedDialogue(hero,npc,esc,btn);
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
 if(npc.legacy&&s.available)body+='<div class="dlg-actions">'+btn("Городское поручение","talk")+'</div>';
 body+='<div class="dlg-actions">'+btn("К списку жителей","npc-list")+'</div>';
 shell(npc.name,body,place.name+" · Житель");
}
export function npcJournal(hero,esc,btn){
 const entries=npcs.filter(n=>hero.npcMemory?.[n.id]?.meetings>0);
 return dialogueJournal(hero,npcs,location,esc,btn)+'<h3>Знакомства · '+entries.length+'</h3>'+(entries.length?entries.map(n=>{
 const m=memoryFor(hero,n.id),task=npcTask(n);
 return '<div class="row"><span>'+esc(n.name)+' · '+esc(location(n.place).name)+'</span><b>'+esc(trustName(m.trust))+'</b></div>'+(m.task&&task?'<p class="subtle">'+esc(task.title)+' · '+(m.task==="done"?"Выполнено":"Нужно: "+task.name+" × "+task.quantity)+'</p>':"")+'<div class="dlg-actions">'+btn("На карте","locate:"+n.place)+'</div>';
 }).join(""):"<p>Здесь появятся знакомые жители и их просьбы.</p>");
}

export function npcMapDialog(id,ctx){
 const {hero,now,esc,btn,shell,notify}=ctx,npc=npcById(id);
 if(!npc)return notify("Житель не найден.",true);
 if(currentLocation(hero)?.id===npc.place)return npcDialog("npc:"+id,ctx);
 const p=location(npc.place),m=npcMotion(npc,now());
 shell(npc.name,'<div class="npc-dossier"><span class="npc-seal large">'+esc(npc.name.slice(0,1))+'</span><div><div class="kicker">'+esc(roles[npc.role].name)+'</div><p>'+esc(npc.bio||roles[npc.role].bio)+'</p><small>'+esc(p.name)+' · '+esc(m.activity)+'</small></div></div><p>Чтобы поговорить с жителем, сначала доберись до его поселения.</p><div class="dlg-actions">'+btn("К поселению","locate:"+p.id,"btn")+btn("Закрыть","close")+'</div>',"Жители Скайрима");
}
