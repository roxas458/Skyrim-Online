import {magicState,spellById,spellAvailability} from "../../public/spells.js";
import {improveSkill} from "../../public/character.js";
import {check,log} from "./core.js";
export function magicAction(h,a,now){
 if(!["spell-learn","spell-equip","spell-cast","heal-spell","light-spell"].includes(a.type))return null;
 const state=magicState(h),legacy=a.type==="heal-spell"?"healing":a.type==="light-spell"?"candlelight":null;
 if(a.type==="spell-equip"){
  check(["left","right"].includes(a.hand),"Выбери руку.");
  check(a.spell===null||state.known.includes(a.spell),"Заклинание не изучено.",409);
  state[a.hand]=a.spell;h.spells=state;return h;
 }
 if(a.type==="spell-cast")check(["left","right"].includes(a.hand),"Выбери руку.");
 const s=spellById(legacy||(a.type==="spell-cast"?state[a.hand]:a.spell));
 check(s&&!s.future,"Заклинание недоступно.",409);
 const available=spellAvailability(h,s,now);
 if(a.type==="spell-learn"){
  check(available.status==="learn","Заклинание уже изучено или навык недостаточен.",409);
  state.known.push(s.id);h.spells=state;log(h,now,"Изучено заклинание: "+s.name);return h;
 }
 check(available.status==="known"&&available.canCast,available.reason,409);
 h.vitals.magicka-=s.cost;
 if(s.stat){const max="max"+s.stat[0].toUpperCase()+s.stat.slice(1);h.vitals[s.stat]=Math.min(h.vitals[max],h.vitals[s.stat]+s.amount);}
 if(s.duration)h.lightUntil=now+s.duration;
 improveSkill(h,s.school);h.spells=state;return h;
}
