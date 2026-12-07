import {level} from "./world.js";
import {skillValue} from "./character.js";
import {perkById,learnedPerks} from "./data/perks.js";
export {perks,perkById,skillPerks,learnedPerks,perkBonus} from "./data/perks.js";
export const perkPoints=h=>Math.max(0,level(h.xp)-1-learnedPerks(h).length);
export function perkStatus(h,p){
 if(!p)return {status:"unknown",reason:"Неизвестная способность"};
 const known=learnedPerks(h);
 if(known.includes(p.id))return {status:"learned",reason:"Изучено"};
 if(skillValue(h,p.skill)<p.required)return {status:"locked",reason:"Требуется навык "+p.required};
 if(p.requires.some(id=>!known.includes(id)))return {status:"locked",reason:"Сначала изучи предыдущую звезду"};
 if(!perkPoints(h))return {status:"locked",reason:"Нет очков способностей"};
 return {status:"available",reason:"Доступно · 1 очко"};
}
