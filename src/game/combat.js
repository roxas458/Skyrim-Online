import {realtimeState,isRealtime,PULSE_INTERVAL,MAX_LAG,abilityDelay,appendCombatEvent} from "../../public/realtime-combat.js";
import {currentEnemy} from "./enemy-population.js";
import {canStartEnemyChallenge,enemyChallengeProfile} from "../../public/enemy-challenges.js";
import {interiorPosition,interiorMoving,interiorDistance} from "../../public/interiors.js";
import {basePosition,distance} from "../../public/world.js";
import {perkBonus} from "../../public/data/perks.js";
import {combatActions,combatPlace,combatProfile,trialById,combatDefinition,ROUND_DELAY,TRIAL_COOLDOWN} from "../../public/combat.js";
import {activeMagic,spellById} from "../../public/spells.js";
import {improveSkill} from "../../public/character.js";
import {check,log} from "./core.js";
const clamp=(v,min,max)=>Math.min(max,Math.max(min,v));
function train(h,key){
 const progress=h.combatPractice||={};
 progress[key]=(progress[key]||0)+1;
 if(progress[key]>=4){progress[key]=0;improveSkill(h,key);}
}
function finish(h,status,now){
 h.combat.status=status;h.combat.finishedAt=now;h.combat.readyAt=now;
 if(h.combat.kind==="enemy"){
  const s=h.combat;
  if(status==="won"){
   if(h.enemyChallenges?.epoch!==s.epoch)h.enemyChallenges={epoch:s.epoch,completed:[]};
   if(!h.enemyChallenges.completed.includes(s.enemy.id)){h.enemyChallenges.completed.push(s.enemy.id);h.xp+=enemyChallengeProfile(s.enemy).xp;h.enemyChallengeWins=(h.enemyChallengeWins||0)+1;}
   log(h,now,"Игровая встреча завершена: "+s.enemy.name);
  }else log(h,now,"Игровая встреча окончена.");
  return h;
 }
 if(status==="won"){h.xp+=12;h.combatWins=(h.combatWins||0)+1;log(h,now,"Учебное испытание завершено.");}
 else log(h,now,status==="left"?"Учебное испытание прервано.":"Учебное испытание окончено.");
 return h;
}
// Resolve elapsed pulses, not one response per player action. Bounded replay
// closes abandoned sessions rather than simulating an unlimited offline fight.
export function advanceCombatClock(h,now){
 const s=h.combat;if(s?.status!=="active"||!isRealtime(s))return false;
 if(s.until&&now>=s.until){finish(h,"ended",now);return true;}
 if(now<s.nextPulse)return false;
 if(now-s.nextPulse>MAX_LAG){appendCombatEvent(s,now,"Встреча окончена после длительного перерыва.");finish(h,"ended",now);return true;}
 const t=combatDefinition(s),p=combatProfile(h),v=h.vitals;if(!t||!v)return false;
 while(s.status==="active"&&s.nextPulse<=now){
  const at=s.nextPulse,guarded=s.guardUntil>=at,protection=Math.min(.8,p.protection+activeMagic(h,at).reduce((n,e)=>n+(spellById(e.id)?.protection||0),0));
  const loss=Math.max(1,Math.round(t.pressure*(1-protection)*(guarded?(p.shield?.3:.5)*(1-perkBonus(h,"guard","block")):1)));
  v.health=Math.max(1,v.health-loss);s.pulses++;s.nextPulse+=PULSE_INTERVAL;
  if(!guarded)s.combo=0;
  if(p.light)train(h,"lightArmor");if(p.heavy)train(h,"heavyArmor");
  appendCombatEvent(s,at,guarded?"Магическая волна смягчена · здоровье −"+loss:"Импульс испытания · здоровье −"+loss,guarded?"guard":"pulse");
  if(v.health<=1)finish(h,"ended",at);
 }
 return true;
}
export function magicTrialRound(h,spell,now){return combatAction(h,{type:"combat-magic"},now,spell);}
export function combatAction(h,a,now,spell=null){
 const type=a.type;
 if(!combatActions.includes(type)&&!(type==="combat-magic"&&spell?.trial))return null;
 const s=h.combat,v=h.vitals;
 if(type==="combat-enemy-start"){
  const e=currentEnemy(a.enemy,now,h.interior?.building||null);
  check(e&&canStartEnemyChallenge(h,e.member,e.epoch,now),"Выбери доступное существо поблизости.",409);
  check(v.health>=25&&(!s?.finishedAt||now>=s.finishedAt+TRIAL_COOLDOWN),"Восстанови силы или дождись следующей встречи.",409);
  const {id,type,name,level,race}=e.member,enemy={id,type,name,level,race},p=enemyChallengeProfile(enemy);
  h.combat={kind:"enemy",trial:null,enemy,epoch:e.epoch,until:e.until,origin:h.interior?interiorPosition(h,now):basePosition(h),building:h.interior?.building||null,place:e.site,status:"active",points:p.points,maxPoints:p.points,round:0,readyAt:now,startedAt:now,...realtimeState(now),last:"Игровая встреча началась."};
  log(h,now,"Встреча: "+name);return h;
 }
 if(type==="combat-start"){
  const t=trialById(a.trial),place=combatPlace(h);
  check(t&&place,"Выбери испытание на городской площадке.",409);
  check(s?.status!=="active","Сначала заверши текущее испытание.",409);
  check(!s?.finishedAt||now>=s.finishedAt+TRIAL_COOLDOWN,"Площадка ещё восстанавливается.",409);
  check(v.health>=25,"Сначала восстанови здоровье.",409);
  h.combat={trial:t.id,place,status:"active",points:t.points,maxPoints:t.points,round:0,readyAt:now,startedAt:now,...realtimeState(now),last:"Испытание началось."};
  log(h,now,"Начато испытание: "+t.name);return h;
 }
 check(s?.status==="active","Нет активного испытания.",409);
 if(type==="combat-leave")return finish(h,"left",now);
 if(s.kind==="enemy"){if(now>=s.until)return finish(h,"ended",now);const same=s.building?h.interior?.building===s.building&&!interiorMoving(h,now)&&interiorDistance(interiorPosition(h,now),s.origin)<.01:!h.interior&&distance(basePosition(h),s.origin)<.01;check(!h.journey&&!h.justice?.sentence&&same,"Вернись к месту встречи.",409);}
 else check(combatPlace(h)===s.place,"Испытание доступно только на площадке.",409);
 check(now>=s.readyAt,isRealtime(s)?"Способность ещё восстанавливается.":"Дождись следующего раунда.",409);
 const t=combatDefinition(s),p=combatProfile(h);
 check(t,"Испытание недоступно.",409);
 let score=0,loss=0,cost=0;
 if(type==="combat-magic"){score=Math.round(spell.trial*(1+perkBonus(h,"trialMagic","destruction")));}
 else if(type==="combat-strike"||type==="combat-power"){
  cost=type==="combat-power"?18:6;check(v.stamina>=cost,"Недостаточно выносливости.",409);
  score=Math.max(2,Math.round(p.power*(type==="combat-power"?1.65:1)-t.guard*.25));
  train(h,p.skill);
 }else if(type==="combat-guard"){
  cost=4;check(v.stamina>=cost,"Недостаточно выносливости.",409);
  score=2;train(h,"block");
 }else if(type==="combat-recover"){v.stamina=Math.min(v.maxStamina,v.stamina+14);}
 v.stamina=clamp(v.stamina-cost,0,v.maxStamina);
 if(isRealtime(s)){
  if(type==="combat-guard"){s.guardUntil=now+1800;score=0;}
  if(score>0){
   s.combo=s.lastProgressAt!==null&&now-s.lastProgressAt<=3500?Math.min(3,(s.combo||0)+1):1;
   s.lastProgressAt=now;score=Math.max(1,Math.round(score*(1+.08*(s.combo-1))));
  }
  s.points=Math.max(0,s.points-score);s.round++;s.readyAt=now+abilityDelay[type];
  appendCombatEvent(s,now,type==="combat-guard"?"Защита активна":type==="combat-recover"?"Восстановление выносливости":"Прогресс +"+score+(s.combo>1?" · серия ×"+s.combo:""),type==="combat-guard"?"guard":score?"progress":"recover");
  if(s.points===0)return finish(h,"won",now);
  return h;
 }
 s.points=Math.max(0,s.points-score);s.round++;s.readyAt=now+ROUND_DELAY;
 if(s.points>0){
  const protection=Math.min(.8,p.protection+activeMagic(h,now).reduce((n,e)=>n+(spellById(e.id)?.protection||0),0));
  loss=Math.max(1,Math.round(t.pressure*(1-protection)*(type==="combat-guard"?(p.shield?.3:.5)*(1-perkBonus(h,"guard","block")):1)));
  v.health=Math.max(1,v.health-loss);
  if(p.light)train(h,"lightArmor");if(p.heavy)train(h,"heavyArmor");
 }
 s.last="Раунд "+s.round+" · прогресс "+score+" · здоровье −"+loss;
 if(s.points===0)return finish(h,"won",now);
 if(v.health<=1)return finish(h,"ended",now);
 return h;
}
