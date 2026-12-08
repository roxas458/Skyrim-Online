import {nearbyResidents,TALK_RADIUS,HEAR_RADIUS,ringGeometry} from "../proximity.js";
import {worldPosition,nearbyLocation} from "../world.js";
import {ambientExchange,approachGreeting,conversationAudible} from "../ambient-dialogue.js";
import {audibleWildernessConversation} from "../wilderness-encounters.js";
import {scheduledConversations,audibleConversation} from "../dynamic-conversations.js";
export function createEncounterHud({root,rings,hero,now,visible,preferences}){
 const prompt=root.querySelector("#nearby-interaction"),target=prompt.querySelector("span"),sub=root.querySelector("#ambient-subtitle"),name=sub.querySelector("b"),text=sub.querySelector("span");
 let last=-Infinity,active=null,nextAt=0,who=null,speakerId=null,spoken=false;
 const cooldown=new Map(),topics=new Map(),pending=new Set();let inside=new Set(),lastPlace=null,history=[],sharedKey=null;const heard=new Set();
 for(const [el,radius] of [[rings.children[0],HEAR_RADIUS],[rings.children[1],TALK_RADIUS]]){const g=ringGeometry(radius);el.style.width=g.width+"%";el.style.height=g.height+"%";}
 function stopVoice(){if(spoken){try{window.speechSynthesis?.cancel();}catch{}spoken=false;}}
 function clear(){stopVoice();active=null;sharedKey=null;speakerId=null;sub.hidden=true;}
 function speak(line,range){
  if(!preferences().npcVoices)return;
  try{
   const engine=window.speechSynthesis,Voice=window.SpeechSynthesisUtterance;
   const voices=engine?.getVoices().filter(v=>v.localService&&/^ru(?:-|_)/i.test(v.lang))||[],hash=[...line.npc].reduce((n,c)=>(Math.imul(n,31)+c.charCodeAt(0))>>>0,0),voice=voices[hash%voices.length];
   if(!voice||!Voice)return;
   stopVoice();const utterance=new Voice(line.text);utterance.voice=voice;utterance.lang=voice.lang;utterance.rate=line.rate||.92;utterance.pitch=line.pitch||1;utterance.volume=Math.max(.15,Math.min(.9,1-range/HEAR_RADIUS*.7));engine.speak(utterance);spoken=true;
  }catch{}
 }
 function render(force=false){
  const wall=Date.now();if(!force&&wall-last<180)return;last=wall;
  const h=hero(),t=now(),prefs=preferences(),shown=!!h&&visible(),pos=h?worldPosition(h,t):null,place=pos?nearbyLocation(pos):null;
  if(who!==h?.name){who=h?.name;cooldown.clear();topics.clear();pending.clear();inside.clear();history=[];heard.clear();lastPlace=null;clear();nextAt=wall+500;}
  const scope=place?.id+":"+(h?.interior?.building||"street");
  if(lastPlace!==scope){lastPlace=scope;pending.clear();inside.clear();topics.clear();clear();nextAt=wall+500;}
  rings.hidden=!shown||!place||!!h?.interior||!prefs.interactionRadius;
  if(!rings.hidden){for(const el of rings.children){el.style.left=pos.x+"%";el.style.top=pos.y+"%";}}
  root.hidden=!shown;if(!shown){prompt.hidden=true;clear();return;}
  const residents=nearbyResidents(h,t),nearest=residents.find(e=>e.range<=TALK_RADIUS);
  prompt.hidden=!nearest;
  if(nearest){target.textContent=(h.journey?"Остановиться и поговорить · ":"Говорить · ")+nearest.npc.name;prompt.dataset.do="npc-interact:"+nearest.npc.id;}
  if(!prefs.npcVoices)stopVoice();
  const closeIds=new Set(residents.filter(e=>e.range<=TALK_RADIUS).map(e=>e.npc.id));
  for(const id of closeIds)if(!inside.has(id))pending.add(id);
  for(const id of pending)if(!closeIds.has(id))pending.delete(id);
  inside=closeIds;
  if(!prefs.subtitles&&!prefs.npcVoices){pending.clear();clear();return;}
  for(const [id,until] of cooldown)if(until<=wall)cooldown.delete(id);
  for(const [key,until] of topics)if(until<=wall)topics.delete(key);
  // Shared exchanges keep their world-clock phase even when the player joins late.
  const shared=audibleWildernessConversation(h,t)|| (place?audibleConversation(scheduledConversations(place.id,t),residents,t):null);
  if(shared){
   const key=shared.conversation.id+":"+shared.index;
   if(sharedKey!==key){
    clear();sharedKey=key;speakerId=shared.line.npc;name.textContent=shared.line.name;text.textContent=shared.line.text;
    for(const id of shared.conversation.speakers){pending.delete(id);cooldown.set(id,wall+65000);}
    if(!heard.has(key)){heard.add(key);if(heard.size>120)heard.delete(heard.values().next().value);
     record(shared.line,shared.entry,{conversation:shared.conversation.id,topic:shared.line.topic,turn:shared.index+1});
     if(shared.until-t>=2500)speak(shared.line,shared.entry.range);
    }
   }
   sub.hidden=!prefs.subtitles;return;
  }
  if(sharedKey){clear();nextAt=wall+1800;}
  if(active){
   if(!conversationAudible(active.lines,residents)){clear();nextAt=wall+1800;return;}
   const current=active.lines[active.index],entry=residents.find(e=>e.npc.id===current.npc);
   if(!entry){clear();nextAt=wall+1800;return;}
   if(wall<active.until){sub.hidden=!prefs.subtitles;return;}
   stopVoice();active.index++;
   if(active.index>=active.lines.length){clear();nextAt=wall+3500;return;}
   const next=active.lines[active.index],e=residents.find(e=>e.npc.id===next.npc);
   if(!e){clear();nextAt=wall+1800;return;}
   present(next,e,wall,prefs);return;
  }
  if(wall<nextAt)return;
  const excluded=new Set(cooldown.keys());
  const greeting=approachGreeting(residents.filter(e=>pending.has(e.npc.id)),h,t,new Set(),excluded);
  const lines=greeting.length?greeting:ambientExchange(residents.filter(e=>!excluded.has(e.npc.id)).slice(0,1),h,t,excluded,new Set(topics.keys()));
  if(!lines.length){nextAt=wall+1500;return;}
  for(const l of lines){cooldown.set(l.npc,wall+65000);pending.delete(l.npc);}
  if(lines[0].topic!=="greeting")topics.set(lines[0].topic,wall+90000);
  active={lines,index:0,until:wall};
  present(lines[0],residents.find(e=>e.npc.id===lines[0].npc),wall,prefs);
 }
 function record(line,entry,meta={}){history.push({npc:line.npc,name:line.name,text:line.text,place:entry.motion.place,time:now(),...meta});if(history.length>40)history.shift();}
 function present(line,entry,wall,prefs){
  speakerId=line.npc;name.textContent=line.name;text.textContent=line.text;sub.hidden=!prefs.subtitles;
  record(line,entry);
  active.until=wall+Math.max(3300,Math.min(12000,line.text.length*72+900));
  speak(line,entry.range);
 }
 return {render,speaker:()=>speakerId,history:()=>history.map(x=>({...x}))};
}
