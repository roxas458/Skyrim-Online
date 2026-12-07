import {normalizeAppearance} from "./appearance.js";
// Equal-status fantasy styles, purely cosmetic; no changes to gameplay.
const styles=[
 ["Странник",{hair:1,hairColor:3,face:0,outfit:0,marks:0}],
 ["Северный дозор",{hair:4,hairColor:4,face:1,outfit:1,marks:5}],
 ["Хранитель знаний",{hair:3,hairColor:7,face:2,outfit:2,marks:2}],
 ["Лесной путник",{hair:9,hairColor:1,face:3,outfit:3,marks:4}],
 ["Горожанин",{hair:8,hairColor:2,face:4,outfit:4,marks:0}],
 ["Морской странник",{hair:5,hairColor:5,face:5,outfit:0,marks:3}]
];
export function appearancePresets(race,sex){
 return styles.map(([name,style],i)=>({id:i,name,appearance:normalizeAppearance({...style,sex,skin:(i+race)%6,eyes:(i+race)%8,beard:sex===0?i%6:0},race)}));
}
export function appearancePatch(hero,raw){
 return normalizeAppearance(raw,hero.race);
}
