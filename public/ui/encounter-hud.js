import {nearbyResidents,TALK_RADIUS,HEAR_RADIUS,ringGeometry} from "../proximity.js";
import {worldPosition,nearbyLocation} from "../world.js";
import {ambientExchange} from "../ambient-dialogue.js";
export function createEncounterHud({root,rings,hero,now,visible,preferences}){
 const prompt=root.querySelector("#nearby-interaction"),target=prompt.querySelector("span"),sub=root.querySelector("#ambient-subtitle"),name=sub.querySelector("b"),text=sub.querySelector("span");
 let last=-Infinity,active=null,nextAt=0,who=null,speakerId=null,spoken=false;
 const cooldown=new Map();
 for(const [el,radius] of [[rings.children[0],HEAR_RADIUS],[rings.children[1],TALK_RADIUS]]){const g=ringGeometry(radius);el.style.width=g.width+"%";el.style.height=g.height+"%";}
 function stopVoice(){if(spoken){try{window.speechSynthesis?.cancel();}catch{}spoken=false;}}
 function clear(){stopVoice();active=null;speakerId=null;sub.hidden=true;}
 function speak(line,range){
  if(!preferences().npcVoices)return;
  try{
   const engine=window.speechSynthesis,Voice=window.SpeechSynthesisUtterance;
   const voice=engine?.getVoices().find(v=>v.localService&&/^ru(?:-|_)/i.test(v.lang));
   if(!voice||!Voice)return;
   stopVoice();const utterance=new Voice(line.text);utterance.voice=voice;utterance.lang=voice.lang;utterance.rate=.92;utterance.volume=Math.max(.15,Math.min(.9,1-range/HEAR_RADIUS*.7));engine.speak(utterance);spoken=true;
  }catch{}
 }
 function render(force=false){
  const wall=Date.now();if(!force&&wall-last<180)return;last=wall;
  const h=hero(),t=now(),prefs=preferences(),shown=!!h&&visible(),pos=h?worldPosition(h,t):null,place=pos?nearbyLocation(pos):null;
  if(who!==h?.name){who=h?.name;cooldown.clear();clear();nextAt=wall+500;}
  rings.hidden=!shown||!place||!prefs.interactionRadius;
  if(!rings.hidden){for(const el of rings.children){el.style.left=pos.x+"%";el.style.top=pos.y+"%";}}
  root.hidden=!shown;if(!shown||!place){prompt.hidden=true;clear();return;}
  const residents=nearbyResidents(h,t),nearest=residents.find(e=>e.range<=TALK_RADIUS);
  prompt.hidden=!nearest;
  if(nearest){target.textContent=(h.journey?"Остановиться и поговорить · ":"Говорить · ")+nearest.npc.name;prompt.dataset.do="npc-interact:"+nearest.npc.id;}
  if(!prefs.subtitles&&!prefs.npcVoices){clear();return;}
  for(const [id,until] of cooldown)if(until<=wall)cooldown.delete(id);
  if(active){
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
  const lines=ambientExchange(residents,h,t,new Set(cooldown.keys()));
  if(!lines.length)return;
  for(const l of lines)cooldown.set(l.npc,wall+50000);
  active={lines,index:0,until:wall};
  present(lines[0],residents.find(e=>e.npc.id===lines[0].npc),wall,prefs);
 }
 function present(line,entry,wall,prefs){
  speakerId=line.npc;name.textContent=line.name;text.textContent=line.text;sub.hidden=!prefs.subtitles;
  active.until=wall+Math.max(3300,Math.min(8500,line.text.length*65+800));
  speak(line,entry.range);
 }
 return {render,speaker:()=>speakerId};
}
