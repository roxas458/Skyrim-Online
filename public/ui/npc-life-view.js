import {guildById} from "../data/guilds.js";
import {factionColleaguesMarkup} from "./faction-life-view.js";
import {lifeProfile,interests,npcMood,acquaintanceSummary,leisureActivity} from "../npc-life.js";
import {npcSocialConnections} from "../npc-movement.js";
import {npcById} from "../npcs.js";
export function socialConnectionsMarkup(npc,motion,now,esc){
 const links=npcSocialConnections(npc,now).slice(0,8),partner=motion.socialMeeting&&npcById(motion.socialMeeting.partner);
 return '<h4>Знакомства с жителями</h4>'+(partner?'<p>Текущая встреча: '+esc(partner.name)+'</p>':"")+(links.length?links.map(r=>'<div class="row"><span>'+esc(r.npc.name)+'</span><small>'+esc(r.label)+' · встреч: '+r.meetings+'</small></div>').join(""):'<p class="subtle">За последние 14 игровых дней новых знакомств нет.</p>');
}
export function npcLifePanel(hero,npc,motion,now,progress,esc){
 const p=lifeProfile(npc),m=npcMood(npc,now,motion,progress),a=acquaintanceSummary(hero,npc);
 const labels={help:"Выполнена просьба",promise:"Принята просьба",talk:"Разговор"};
 return '<section class="npc-life-panel"><h3>Личность и повседневность</h3><div class="npc-life-grid"><div><small>Характер</small><b>'+esc(p.personality)+'</b></div><div><small>Настроение</small><b>'+esc(m.name)+'</b><small>'+esc(m.reason)+'</small></div><div><small>Интересы</small><b>'+esc(p.interests.map(i=>interests[i].name).join(" · "))+'</b></div><div><small>Цель</small><b>'+esc(a.trust>=5?p.goal:"Откроется при доверии 5")+'</b></div></div>'+(npc.guildMember?'<div class="npc-routine"><small>Организация</small><b>'+esc(guildById(npc.guildMember).name)+'</b><span>'+esc(motion.faction?.label||npc.guildDuty)+'</span></div>':"")+(motion.civic?'<div class="npc-routine"><small>Общественная жизнь</small><b>'+esc(motion.civic.label)+'</b><span>'+esc(motion.location)+'</span></div>':"")+(motion.camp?'<div class="npc-routine"><small>Встреча в пути</small><b>Общий привал</b><span>Беседует с другим путником</span></div>':motion.fieldTrip?'<div class="npc-routine"><small>Вылазка за пределы поселения</small><b>'+esc(motion.activity)+'</b><span>'+esc(motion.location)+'</span></div>':motion.routine?'<div class="npc-routine"><small>Сегодня · текущее занятие</small><b>'+esc(motion.routine.label)+'</b><span>'+esc(motion.location)+'</span></div>':motion.activity==="Свободное время"?'<p>Сейчас: '+esc(leisureActivity(npc,now))+'</p>':"")+(motion.behavior?'<div class="npc-routine"><small>Реакция на окружение</small><b>'+esc(motion.behavior.label)+'</b><span>'+esc(motion.behavior.reason)+'</span></div>':"")+factionColleaguesMarkup(npc,now,esc)+socialConnectionsMarkup(npc,motion,now,esc)+'<h4>Память о знакомстве</h4><p>Дней знакомства: '+a.meetings+' · '+(a.helped?"Помнит оказанную помощь":"Совместных поручений пока нет")+'</p>'+(a.history.length?'<div class="npc-life-history">'+a.history.slice(-5).reverse().map(x=>'<div class="row"><span>'+esc(labels[x.kind]||"Встреча")+'</span><small>'+esc(x.topic||"")+' · день '+x.day+'</small></div>').join("")+'</div>':'<p class="subtle">История пополняется при разговорах и выполнении просьб.</p>')+'</section>';
}

export function dailyLifeMarkup(life,esc,btn){
 if(!life)return "";
 const activities=life.activities.slice(0,4).map(a=>'<div class="row"><span>'+esc(a.label)+'</span><b>'+a.count+'</b></div>').join("");
 const examples=life.examples.map(n=>'<div class="household-member"><div><b>'+esc(n.name)+'</b><small>'+esc(n.activity)+' · '+esc(n.location)+'</small></div>'+btn("Сведения","npc-map:"+n.id)+'</div>').join("");
 return '<section class="npc-life-panel"><h3>Живая хроника поселения</h3><div class="npc-life-grid"><div><small>Совместных встреч</small><b>'+life.gatherings+'</b></div><div><small>Жителей в помещениях</small><b>'+life.indoor+'</b></div></div><details><summary>Чем заняты жители</summary>'+(activities||'<p class="subtle">Сейчас нет дополнительных занятий.</p>')+examples+'</details></section>';
}
