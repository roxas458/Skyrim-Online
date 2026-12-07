import {lootMarkup} from "./loot-view.js";
import {enemyTypes} from "../data/enemies.js";
import {trials,trialById,combatDefinition,combatProfile,combatPlace,combatReady} from "../combat.js";
import {magicState,spellById} from "../spells.js";
import {skillName} from "../character.js";
const statuses={active:"В испытании",won:"Испытание пройдено",ended:"Испытание завершено",left:"Испытание прервано"};
const meter=(label,value,max)=>'<div class="combat-meter"><span>'+label+' <b>'+Math.floor(value)+' / '+max+'</b></span><progress max="'+max+'" value="'+value+'"></progress></div>';
export function combatMarkup(h,visitors,now,esc,btn,shared=null){
 const s=h.combat,p=combatProfile(h),r=combatReady(h,now),place=combatPlace(h);
 const local=visitors.filter(v=>v.name!==h.name&&v.combat?.place===(s?.status==="active"?s.place:place)&&v.combat.status==="active");
 const peers='<div class="combat-peers"><h3>Другие участники</h3>'+(local.length?local.map(v=>'<p>'+esc(v.name)+' · '+esc(trialById(v.combat.trial)?.name||"Испытание")+' · раунд '+v.combat.round+'</p>').join(""):'<p>На площадке пока нет других участников.</p>')+'</div>';
 const magic=magicState(h),spellButtons=["left","right"].map(hand=>{const s=spellById(magic[hand]);return s?.trial?btn(s.name,"combat-spell:"+hand):"";}).join("");
 const profile='<div class="combat-profile"><span>Экипировка <b>'+esc(p.weaponName)+'</b></span><span>Игровая сила <b>'+p.power+'</b></span><span>Защита <b>'+p.armor+'</b></span><span>Навык <b>'+esc(skillName(p.skill))+'</b></span></div>';
 let content='';
 if(r.active&&s.shared&&shared?.complete){content='<div class="combat-arena"><h3>Общая встреча завершена</h3><p>Участников с вкладом: '+shared.contributors+'</p>'+lootMarkup(shared.reward,esc)+(shared.contributed&&!shared.claimed?btn("Получить награду","enemy-claim:"+s.enemy.id,"btn"):"")+btn("Покинуть испытание","combat-leave")+'</div>';}
 else if(r.active){
  content='<div class="combat-arena"><div class="combat-rune" aria-hidden="true">◇</div><h3>'+esc(combatDefinition(s)?.name||"Испытание")+'</h3>'+meter(s.kind==="enemy"?"Энергия противника":"Энергия конструкта",s.shared&&shared?shared.points:s.points,s.maxPoints)+(s.shared?'<p>Общий прогресс · участников с вкладом: '+(shared?.contributors||0)+'</p>':"")+meter("Здоровье",r.v.health,r.v.maxHealth)+meter("Выносливость",r.v.stamina,r.v.maxStamina)+'<p class="combat-log" role="status">'+esc(s.last)+'</p><div class="combat-controls">'+btn("Действие","combat-strike","btn")+btn("Усиленное действие","combat-power")+btn("Защита","combat-guard")+btn("Восстановить силы","combat-recover")+spellButtons+btn("Покинуть испытание","combat-leave")+'</div><small>Раунды рассчитываются сервером. Выйти можно в любой момент.</small></div>';
 }else{
  content=(s?'<p role="status">'+esc(statuses[s.status]||"")+'</p>':'')+'<p>'+(!place?"Площадка доступна снаружи в любой из девяти столиц.":r.canStart?"Выбери уровень учебного испытания.":"Восстанови силы или дождись готовности площадки.")+'</p><div class="combat-trials">'+trials.map(t=>'<article><b>'+esc(t.name)+'</b><small>Энергия '+t.points+'</small>'+(r.canStart?btn("Начать","combat-start:"+t.id,"btn"):"")+'</article>').join("")+'</div>';
 }
 const last=h.lastEncounterLoot,received=s?.status==="won"&&last?.id===s.enemy?.id?'<h3>Полученная награда</h3>'+lootMarkup(last,esc):"";
 return '<div class="combat-panel">'+profile+content+received+peers+'<p class="subtle">Встречи с существами используют общий прогресс. Городские учебные испытания остаются персональными.</p></div>';
}
