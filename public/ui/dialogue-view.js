import {dialogueView} from "../dialogue.js";
export function advancedDialogue(hero,npc,esc,btn,now=Date.now()){
 const v=dialogueView(hero,npc,now);
 return '<section class="advanced-dialogue"><div class="dialogue-eyebrow"><span>Разговор</span><span>'+esc(v.personality)+'</span></div><div class="dialogue-reply">«'+esc(v.line)+'»</div><div class="dialogue-choices">'+v.choices.map(o=>o.locked?'<button disabled class="dialogue-locked" title="'+esc(o.locked)+'"><span>'+esc(o.label)+'</span><small>'+esc(o.locked)+'</small></button>':btn(o.label,"npc-dialogue:"+npc.id+":"+o.id,"outline")).join("")+'</div>'+(v.news?'<div class="dialogue-clue"><span>'+esc(v.news.title)+'</span>'+btn("Узнать о событии","events:"+v.news.place)+'</div>':"")+(v.rumour?'<div class="dialogue-clue"><span>Весть · '+esc(v.rumour.title)+'</span>'+btn("Место на карте","locate:"+v.rumour.origin)+(v.rumour.end>now?btn("Текущие новости","events:"+v.rumour.origin):"")+'</div>':"")+(v.clueName?'<div class="dialogue-clue"><span>Наводка · '+esc(v.clueName)+'</span>'+btn("На карте","locate:"+v.state.clue)+'</div>':"")+'</section>';
}
export function dialogueJournal(hero,npcs,location,esc,btn){
 const clues=new Map();
 for(const n of npcs){const id=hero.npcMemory?.[n.id]?.dialogue?.clue;if(typeof id==="string"&&location(id)&&!clues.has(id))clues.set(id,n.name);}
 return '<h3>Наводки из разговоров · '+clues.size+'</h3>'+(clues.size?[...clues].map(([id,name])=>'<div class="row"><span>'+esc(location(id).name)+'<small> · '+esc(name)+'</small></span>'+btn("На карте","locate:"+id)+'</div>').join(""):"<p>Расспрашивай жителей о здешних местах.</p>");
}
