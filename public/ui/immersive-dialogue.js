import {dialogueView} from "../dialogue.js";
import {campaignReply} from "../campaign.js";
import {sideDialogueStories,sideRumor,sideRecollection} from "../side-stories.js";
import {storyQuests,storyRecord,storyStage,storyUnlocked} from "../story-quests.js";
import {memoryFor,npcReply,npcTask,roles,topics} from "../npcs.js";
import {availableCount} from "../settlements.js";
import {residentPortrait} from "./population-view.js";
import {provinceDialogue} from "../provinces.js";
import {provinceHold} from "../civil-war.js";
import {factionPresence,audienceTopics,commanderById} from "../war-immersion.js";
import {city} from "../world.js";
import {counselLabels} from "../dialogue-context.js";
const choice=(label,action,esc,locked=null)=>'<button type="button" class="conversation-option"'+(locked?' disabled aria-disabled="true"':' data-do="'+esc(action)+'"')+'><i aria-hidden="true">◇</i><span>'+esc(label)+(locked?'<small>'+esc(locked)+'</small>':"")+'</span></button>';
export function conversationMarkup(hero,npc,motion,now,esc,mode="main",war=null){
 const v=dialogueView(hero,npc,now),m=memoryFor(hero,npc.id),task=npcTask(npc),id=npc.id,hold=provinceHold(motion.place),scene=city(hold)?.id;
 let line=v.line,choices=[];
 const add=(label,action,locked=null)=>choices.push(choice(label,action,esc,locked));
 if(mode==="quick"){
  line=npcReply(npc,m,m.lastTopic||"greeting");
  for(const [topic,label] of Object.entries(topics))add(label,"npc-talk:"+id+":"+topic);
  add("Вернуться к основным темам","npc:"+id);
 }else if(mode==="province"){
  line=provinceDialogue(war,npc,motion,hero)||"Пока у меня нет свежих вестей.";
  add("Местные дела","civil-war-local:"+motion.place);add("Вернуться к темам разговора","npc:"+id);
 }else{
  if(v.state.node==="root")line=campaignReply(hero,npc)||sideRecollection(hero,id)?.line||line;
  for(const q of storyQuests.filter(q=>q.main&&storyUnlocked(hero,q))){const r=storyRecord(hero,q);if((r?storyStage(q,r):q.first)?.npc===id)add("Основная история · "+q.title,"story-info:"+q.id);}
  for(const q of sideDialogueStories(hero,id))add("Местная история · "+q.title,"story-info:"+q.id);
  if(npc.role==="inn"||npc.travel||npc.migration){const q=sideRumor(hero,motion.place,now);if(q&&!sideDialogueStories(hero,id).some(s=>s.id===q.id))add("Слышал что-нибудь интересное? · "+q.title,"story-info:"+q.id);}
  if(npc.commander){const officer=commanderById(npc.commander);if(officer){if(v.state.node==="root")line=officer.values;for(const [topic,label] of Object.entries(audienceTopics))add(label,"war-npc-audience:"+npc.commander+":"+topic);}}
  for(const o of v.choices)add(o.label,"npc-dialogue:"+id+":"+o.id,o.locked);
  if(v.news)add("Узнать о событии: "+v.news.title,"events:"+v.news.place);
  if(v.rumour){add("Место на карте: "+v.rumour.title,"locate:"+v.rumour.origin);if(v.rumour.end>now)add("Текущие новости","events:"+v.rumour.origin);}
  if(v.clueName)add("Отметить на карте: "+v.clueName,"locate:"+v.state.clue);
  if(task&&m.meetings&&m.task!=="done"){
   if(!m.task)add("Я могу помочь с припасами","npc-accept:"+id);
   else add("Вот обещанные припасы","npc-deliver:"+id,availableCount(hero,task.item)<task.quantity?"Нужно: "+task.name+" × "+task.quantity:null);
  }
  if(npc.legacy)add("Городское поручение","talk");
  if(npc.role==="guard")add("Законы и штрафы","justice-guard:"+id);
  if(provinceDialogue(war,npc,motion))add("Что слышно о гражданской войне?","npc-province:"+id);
  add("Другие вопросы","npc-quick-view:"+id);
  add("Поручения и сведения о жителе","npc-details:"+id);
 }
 const faction=npc.role==="guard"&&!motion.travelling?factionPresence(war,motion.place):null;
 const notice=v.state.node==="counsel"?"Порог красноречия: "+v.context.threshold:v.state.node==="counsel-result"&&v.state.counsel[v.state.subject]?"Совет записан в журнал: "+counselLabels[v.state.subject]:"";
 return '<section class="immersive-conversation" data-conversation="'+esc(id)+'" aria-label="Разговор с '+esc(npc.name)+'">'+(scene?'<div class="conversation-scene" style="--conversation-scene:url(/art/'+esc(scene)+'.webp)" aria-hidden="true"></div>':"")+'<div class="conversation-character"><div class="conversation-portrait">'+residentPortrait(npc,esc,true)+'</div><small>'+esc(roles[npc.role].name+(faction?" · "+faction.label:""))+'</small><h2>'+esc(npc.name)+'</h2></div><div class="conversation-menu"><div class="conversation-menu-label">ТЕМЫ РАЗГОВОРА</div><div class="conversation-options" role="group" aria-label="Варианты ответа">'+choices.join("")+'</div>'+(notice?'<p class="conversation-hint">'+esc(notice)+'</p>':"")+'</div><div class="conversation-subtitle" role="status" aria-live="polite"><span>'+esc(npc.name)+':</span> '+esc(line)+'</div><footer class="conversation-footer"><span>↑ ↓ · Выбрать　 Enter · Ответить</span><button type="button" data-do="close"><kbd>Tab / Esc</kbd> Выйти</button></footer></section>';
}
export function conversationMove(items,current,key){
 if(!items.length)return -1;
 if(key==="Home")return 0;if(key==="End")return items.length-1;
 if(current<0)return key==="ArrowUp"?items.length-1:0;
 return (current+(key==="ArrowUp"?-1:1)+items.length)%items.length;
}
export function bindConversationKeys(modal,close){
 modal.addEventListener("keydown",e=>{
  if(!modal.classList.contains("conversation-modal")||e.altKey||e.ctrlKey||e.metaKey||e.target.closest?.("input,textarea,select"))return;
  if(e.key==="Tab"||e.key==="Escape"){e.preventDefault();e.stopPropagation();close();return;}
  if(!["ArrowUp","ArrowDown","Home","End"].includes(e.key))return;
  const items=[...modal.querySelectorAll(".conversation-option:not(:disabled)")];if(!items.length)return;
  e.preventDefault();e.stopPropagation();const next=conversationMove(items,items.indexOf(document.activeElement),e.key);items[next]?.focus();
 });
}
