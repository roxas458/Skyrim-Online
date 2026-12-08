import {factionLife,factionColleagues} from "../faction-life.js";
import {factionActivities} from "../faction-schedule.js";
export function factionLifeMarkup(id,now,esc,btn){
 const life=factionLife(id,now);if(!life)return "";
 const names=Object.entries(life.activities).map(([id,count])=>'<div class="row"><span>'+esc(factionActivities[id]||"Работа в штаб-квартире")+'</span><b>'+count+'</b></div>').join("");
 return '<section class="npc-life-panel"><h3>Повседневная жизнь фракции</h3><p>В штаб-квартире: '+life.present+'/'+life.roster.length+'</p>'+names+(life.next?'<p>Следующее общее занятие: '+esc(factionActivities[life.next.id])+' · '+String(life.next.hour).padStart(2,"0")+':00</p>':"")+'<h4>Участники организации</h4>'+life.roster.map(({npc,motion})=>'<div class="household-member"><div><b>'+esc(npc.name)+'</b><small>'+esc(npc.guildDuty)+' · '+esc(motion.activity)+'</small></div>'+btn("Сведения","npc-map:"+npc.id)+'</div>').join("")+'</section>';
}
export function factionColleaguesMarkup(npc,now,esc){
 const contacts=factionColleagues(npc,now);if(!contacts.length)return "";
 return '<h4>Товарищи по организации</h4>'+contacts.map(c=>'<div class="row"><span>'+esc(c.npc.name)+'</span><small>'+esc(c.kind)+' · общих собраний за неделю: '+c.meetings+'</small></div>').join("");
}
