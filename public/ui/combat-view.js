import {isRealtime,realtimeTiming} from "../realtime-combat.js";
import {lootMarkup} from "./loot-view.js";
import {enemyTypes} from "../data/enemies.js";
import {trials,trialById,combatDefinition,combatProfile,combatPlace,combatReady} from "../combat.js";
import {magicState,spellById} from "../spells.js";
import {vitalsAt,skillName} from "../character.js";
const abilityButton=(label,key,hotkey)=>'<button type="button" class="btn combat-ability" data-do="'+key+'"><kbd>'+hotkey+'</kbd><span>'+label+'</span></button>';
export function updateCombatClock(root,h,now,waiting=false){
 const s=h?.combat,t=realtimeTiming(s,now);if(!root||!t||s.status!=="active")return;
 const pulse=root.querySelector("[data-combat-pulse]"),ready=root.querySelector("[data-combat-ready]"),guard=root.querySelector("[data-combat-guard]"),meter=root.querySelector("[data-combat-countdown]");
 if(pulse)pulse.textContent=(t.pulse/1000).toFixed(1)+" с";
 if(ready)ready.textContent=t.ready?(t.ready/1000).toFixed(1)+" с":"Готово";
 if(guard)guard.textContent=t.guard?(t.guard/1000).toFixed(1)+" с":"Неактивна";
 if(meter)meter.value=t.progress;
 root.classList.toggle("pulse-imminent",t.pulse<=800);
 const v=vitalsAt(h,now),cost={"combat-strike":6,"combat-power":18,"combat-guard":4};
 root.querySelectorAll(".combat-ability").forEach(b=>{b.disabled=waiting||t.ready>0||v.stamina<(cost[b.dataset.do]||0);});
}
function realTimePanel(s,now){
 const t=realtimeTiming(s,now);
 return '<div class="combat-clock"><div class="combat-timing"><span>Следующий импульс <b data-combat-pulse>'+ (t.pulse/1000).toFixed(1)+' с</b></span><progress data-combat-countdown max="1" value="'+t.progress+'"></progress></div><div class="combat-timing-grid"><span>Способность <b data-combat-ready>'+(t.ready?(t.ready/1000).toFixed(1)+" с":"Готово")+'</b></span><span>Защита <b data-combat-guard>'+(t.guard?(t.guard/1000).toFixed(1)+" с":"Неактивна")+'</b></span><span>Серия <b>×'+t.combo+'</b></span></div></div>';
}
const statuses={active:"В испытании",won:"Испытание пройдено",ended:"Испытание завершено",left:"Испытание прервано"};
const meter=(label,value,max)=>'<div class="combat-meter"><span>'+label+' <b>'+Math.floor(value)+' / '+max+'</b></span><progress max="'+max+'" value="'+value+'"></progress></div>';
export function combatMarkup(h,visitors,now,esc,btn,shared=null){
 const s=h.combat,p=combatProfile(h),r=combatReady(h,now),place=combatPlace(h);
 const local=visitors.filter(v=>v.name!==h.name&&v.combat?.place===(s?.status==="active"?s.place:place)&&v.combat.status==="active");
 const peers='<div class="combat-peers"><h3>Другие участники</h3>'+(local.length?local.map(v=>'<p>'+esc(v.name)+' · '+esc(trialById(v.combat.trial)?.name||"Испытание")+' · действий '+v.combat.round+'</p>').join(""):'<p>На площадке пока нет других участников.</p>')+'</div>';
 const magic=magicState(h),spellButtons=["left","right"].map(hand=>{const s=spellById(magic[hand]);return s?.trial?btn(s.name,"combat-spell:"+hand):"";}).join("");
 const profile='<div class="combat-profile"><span>Экипировка <b>'+esc(p.weaponName)+'</b></span><span>Игровая сила <b>'+p.power+'</b></span><span>Защита <b>'+p.armor+'</b></span><span>Навык <b>'+esc(skillName(p.skill))+'</b></span></div>';
 let content='';
 if(s?.shared&&shared?.complete&&(r.active||shared.contributed&&!shared.claimed)){content='<div class="combat-arena"><h3>Общая встреча завершена</h3><p>Участников с вкладом: '+shared.contributors+'</p>'+lootMarkup(shared.reward,esc)+(shared.contributed&&!shared.claimed?btn("Получить награду","enemy-claim:"+s.enemy.id,"btn"):"")+(r.active?btn("Покинуть испытание","combat-leave"):"")+'</div>';}
 else if(r.active){
  content='<div class="combat-arena"><div class="combat-rune" aria-hidden="true">◇</div><h3>'+esc(combatDefinition(s)?.name||"Испытание")+'</h3>'+meter(s.kind==="enemy"?"Энергия противника":"Энергия конструкта",s.shared&&shared?shared.points:s.points,s.maxPoints)+(s.shared?'<p>Общий прогресс · участников с вкладом: '+(shared?.contributors||0)+'</p>':"")+meter("Здоровье",r.v.health,r.v.maxHealth)+meter("Выносливость",r.v.stamina,r.v.maxStamina)+(isRealtime(s)?meter("Магия",r.v.magicka,r.v.maxMagicka)+realTimePanel(s,now):"")+'<p class="combat-log" role="status">'+esc(s.last)+'</p><div class="combat-controls">'+(isRealtime(s)?abilityButton("Обычное действие","combat-strike","1")+abilityButton("Усиленное действие","combat-power","2")+abilityButton("Защита","combat-guard","3")+abilityButton("Восстановление","combat-recover","4"):btn("Действие","combat-strike","btn")+btn("Усиленное действие","combat-power")+btn("Защита","combat-guard")+btn("Восстановить силы","combat-recover"))+spellButtons+btn("Покинуть испытание","combat-leave")+'</div>'+(isRealtime(s)?'<div class="combat-event-feed">'+(s.events||[]).slice(-4).reverse().map(e=>'<p class="combat-event">'+esc(e.label)+'</p>').join("")+'</div><small>Реальное время · сервер рассчитывает импульсы независимо от действий.</small>':'<small>Раунды рассчитываются сервером. Выйти можно в любой момент.</small>')+'</div>';
 }else{
  content=(s?'<p role="status">'+esc(statuses[s.status]||"")+'</p>':'')+'<p>'+(!place?"Площадка доступна снаружи в любой из девяти столиц.":r.canStart?"Выбери уровень учебного испытания.":"Восстанови силы или дождись готовности площадки.")+'</p><div class="combat-trials">'+trials.map(t=>'<article><b>'+esc(t.name)+'</b><small>Энергия '+t.points+'</small>'+(r.canStart?btn("Начать","combat-start:"+t.id,"btn"):"")+'</article>').join("")+'</div>';
 }
 const last=h.lastEncounterLoot,received=s?.status==="won"&&last?.id===s.enemy?.id?'<h3>Полученная награда</h3>'+lootMarkup(last,esc):"";
 return '<div class="combat-panel">'+profile+content+received+peers+'<p class="subtle">Встречи с существами используют общий прогресс. Городские учебные испытания остаются персональными.</p></div>';
}
