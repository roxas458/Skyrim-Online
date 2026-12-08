import {perkBonus} from "./data/perks.js";
import {skillValue,vitalsAt} from "./character.js";
import {spellBook,tomeId,spellTomes} from "./data/spell-catalog.js";
export {spellBook,spellTomes,tomeId};
export const magicCategories=Object.freeze([["all","Все заклинания"],["destruction","Разрушение"],["restoration","Восстановление"],["illusion","Иллюзия"],["conjuration","Колдовство"],["alteration","Изменение"],["shouts","Крики"],["powers","Способности"],["effects","Активные эффекты"]]);
export const spellById=id=>spellBook.find(s=>s.id===id);
export const spellCost=(h,s)=>Math.max(1,Math.ceil(s.cost*(1-perkBonus(h,"magicCost",s.school))));
export const spellForTome=id=>spellById(spellTomes.find(t=>t.id===id)?.spell);
export function magicState(hero){
 const raw=hero?.spells,known=spellBook.filter(s=>s.starter||Array.isArray(raw?.known)&&raw.known.includes(s.id)).map(s=>s.id);
 const hand=(key,fallback)=>raw&&Object.hasOwn(raw,key)?known.includes(raw[key])?raw[key]:null:fallback;
 return {known,left:hand("left","candlelight"),right:hand("right","healing")};
}
export function activeMagic(hero,now){
 const stored=hero?.magicActive||{};
 const list=Object.entries(stored).flatMap(([group,e])=>{
  const s=spellById(e?.id);
  return s?.group===group&&Number.isFinite(e.until)&&e.until>now?[{id:s.id,group,until:e.until}]:[];
 });
 if((hero?.lightUntil||0)>now&&!list.some(e=>e.group==="light"))list.push({id:"candlelight",group:"light",until:hero.lightUntil});
 return list;
}
export function magicEffects(hero,now){return activeMagic(hero,now).map(e=>{const s=spellById(e.id);return {...e,name:s.name,remaining:Math.ceil((e.until-now)/1000),description:s.description};});}
export function publicMagic(hero,now){return activeMagic(hero,now);}
export function magicVisual(hero,now){
 const effects=Array.isArray(hero?.magicVisual)?hero.magicVisual.filter(e=>e.until>now):activeMagic(hero,now);
 return {light:effects.some(e=>e.group==="light"),aura:effects.some(e=>["ward","armor","illusion"].includes(e.group)),summon:hero?.interior?null:spellById(effects.find(e=>e.group==="summon")?.id)?.summon||null};
}
export function spellAvailability(hero,s,now){
 if(!s)return {status:"future",reason:"Заклинание недоступно"};
 const known=magicState(hero).known.includes(s.id);
 if(!known){
  if(skillValue(hero,s.school)<s.required)return {status:"locked",reason:"Требуется навык "+s.required};
  if(s.tome&&!(hero.inventory?.[tomeId(s)]>0))return {status:"book",reason:"Нужен том заклинания"};
  return {status:"learn",reason:s.tome?"Прочитать том":"Можно изучить"};
 }
 const v=vitalsAt(hero,now),active=hero.combat?.status==="active";
 if(s.trial&&!active)return {status:"known",reason:"Только в игровом испытании",canCast:false};
 if(active&&!s.trial)return {status:"known",reason:"Доступно вне испытания",canCast:false};
 if(s.trial&&now<hero.combat.readyAt)return {status:"known",reason:"Способность восстанавливается",canCast:false};
 if(s.summon&&hero.interior)return {status:"known",reason:"Призыв доступен снаружи",canCast:false};
 if(s.stat&&v[s.stat]>=v["max"+s.stat[0].toUpperCase()+s.stat.slice(1)])return {status:"known",reason:"Характеристика уже полная",canCast:false};
 if(s.duration&&activeMagic(hero,now).some(e=>e.id===s.id))return {status:"known",reason:"Заклинание уже действует",canCast:false};
 if((hero.magicCastAt??-Infinity)+750>now&&!s.starter)return {status:"known",reason:"Магия восстанавливается",canCast:false};
 return {status:"known",canCast:v.magicka>=spellCost(hero,s),reason:v.magicka>=spellCost(hero,s)?"Готово к применению":"Недостаточно магии"};
}
