import {isRealtime} from "./realtime-combat.js";
import {activeChallengeProfile} from "./enemy-challenges.js";
import {enhancedValue} from "./data/crafting.js";
import {perkBonus} from "./data/perks.js";
// Abstract turn-based fantasy training. Shared by UI and authoritative server.
import {goods,currentLocation,nearbyCity,basePosition} from "./world.js";
import {equipment,armorRating,weaponRating} from "./settlements.js";
import {skillValue,vitalsAt} from "./character.js";
export const trials=Object.freeze([
 {id:"novice",name:"Учебная руна",points:65,pressure:7,guard:4},
 {id:"adept",name:"Магический страж",points:115,pressure:12,guard:10},
 {id:"expert",name:"Древний конструкт",points:175,pressure:18,guard:20}
].map(Object.freeze));
export const trialById=id=>trials.find(t=>t.id===id);
export const combatActions=Object.freeze(["combat-start","combat-enemy-start","combat-strike","combat-power","combat-guard","combat-recover","combat-leave"]);
export const ROUND_DELAY=900,TRIAL_COOLDOWN=30000;
export function combatProfile(h){
 const id=h?.equipped?.weapon,item=goods.find(g=>g.id===id),art=item?.art;
 const skill=art==="bow"?"archery":["greatsword","battleaxe","warhammer"].includes(art)?"twoHanded":"oneHanded";
 const validWeapon=!!(id&&equipment[id]?.damage&&(h.inventory?.[id]||0)>0);
 const weapon=validWeapon?weaponRating(h):3;
 let light=0,heavy=0;
 for(const id of Object.values(h?.equipped||{})){
  const armor=enhancedValue(h,id,equipment[id]?.armor||0);
  if(!armor||!(h.inventory?.[id]>0))continue;
  if(/^(hide|leather|elven|glass|dragonscale)/.test(id))light+=armor;
  else heavy+=armor;
 }
 return {weaponName:validWeapon?item?.name||id:"Без экипировки",skill,weapon,armor:light+heavy,light,heavy,
  power:Math.round(weapon*(1+skillValue(h,skill)/100)*(1+perkBonus(h,"trialPower",skill))),
  protection:Math.min(.65,(light*(1+skillValue(h,"lightArmor")/100)*(1+perkBonus(h,"armor","lightArmor"))+heavy*(1+skillValue(h,"heavyArmor")/100)*(1+perkBonus(h,"armor","heavyArmor")))/180),
  shield:!!(h.equipped?.shield&&equipment[h.equipped.shield]?.slot==="shield"&&h.inventory?.[h.equipped.shield]>0)};
}
export function combatPlace(h){return h&&!h.journey&&!h.interior?nearbyCity(basePosition(h))?.id||null:null;}
export function combatDefinition(s){return activeChallengeProfile(s)||trialById(s?.trial);}
export function combatStatus(h,now){
 const s=h?.combat;
 if(!s)return null;
 return {trial:s.trial,kind:s.kind||"training",enemyType:s.enemy?.type||null,place:s.place,status:s.status,points:s.points,maxPoints:s.maxPoints,round:s.round,readyAt:s.readyAt,finishedAt:s.finishedAt||null,...(isRealtime(s)?{mode:s.mode,nextPulse:s.nextPulse,guardUntil:s.guardUntil,pulses:s.pulses,combo:s.combo}: {})};
}
export function combatReady(h,now){
 const s=h?.combat,v=vitalsAt(h,now);
 return {active:s?.status==="active",canStart:!!combatPlace(h)&&s?.status!=="active"&&(!s?.finishedAt||now>=s.finishedAt+TRIAL_COOLDOWN)&&v.health>=25,canAct:s?.status==="active"&&now>=s.readyAt,v};
}
