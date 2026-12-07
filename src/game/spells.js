import {perkBonus} from "../../public/data/perks.js";
import {magicState,spellById,spellAvailability,spellForTome,tomeId,activeMagic,spellCost} from "../../public/spells.js";
import {improveSkill} from "../../public/character.js";
import {check,log} from "./core.js";
import {magicTrialRound} from "./combat.js";
export function magicAction(h,a,now){
 if(!["spell-learn","spell-equip","spell-cast","heal-spell","light-spell","read-tome"].includes(a.type))return null;
 const state=magicState(h),legacy=a.type==="heal-spell"?"healing":a.type==="light-spell"?"candlelight":null;
 if(a.type==="spell-equip"){
  check(["left","right"].includes(a.hand),"Выбери руку.");
  check(a.spell===null||state.known.includes(a.spell),"Заклинание не изучено.",409);
  state[a.hand]=a.spell;h.spells=state;return h;
 }
 if(a.type==="spell-cast")check(["left","right"].includes(a.hand),"Выбери руку.");
 const s=a.type==="read-tome"?spellForTome(a.item):spellById(legacy||(a.type==="spell-cast"?state[a.hand]:a.spell));
 check(s,"Заклинание недоступно.",409);
 const available=spellAvailability(h,s,now);
 if(a.type==="spell-learn"||a.type==="read-tome"){
  check(available.status==="learn","Заклинание уже изучено, не хватает навыка или тома.",409);
  if(s.tome){const id=tomeId(s);check(h.inventory?.[id]>0,"Нужен том.",409);h.inventory[id]--;if(!h.inventory[id])h.favorites=(h.favorites||[]).filter(x=>x!==id);}
  state.known.push(s.id);h.spells=state;log(h,now,"Изучено заклинание: "+s.name);return h;
 }
 check(available.status==="known"&&available.canCast,available.reason,409);
 if(s.trial)magicTrialRound(h,s,now);
 h.vitals.magicka-=spellCost(h,s);
 if(s.stat){const max="max"+s.stat[0].toUpperCase()+s.stat.slice(1);h.vitals[s.stat]=Math.min(h.vitals[max],h.vitals[s.stat]+Math.round(s.amount*(1+perkBonus(h,"restore",s.school))));}
 if(s.duration){
  h.magicActive=Object.fromEntries(activeMagic(h,now).map(e=>[e.group,{id:e.id,until:e.until}]));
  const until=now+Math.round(s.duration*(1+perkBonus(h,"duration",s.school)));
  h.magicActive[s.group]={id:s.id,until};
  if(s.group==="light")h.lightUntil=until;
 }
 h.magicCastAt=now;improveSkill(h,s.school);h.spells=state;return h;
}
