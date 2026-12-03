import {skillValue,vitalsAt} from "./character.js";
export const magicCategories=Object.freeze([["all","Все заклинания"],["destruction","Разрушение"],["restoration","Восстановление"],["illusion","Иллюзия"],["conjuration","Колдовство"],["alteration","Изменение"],["shouts","Крики"],["powers","Способности"],["effects","Активные эффекты"]]);
export const spellBook=Object.freeze([
 {id:"healing",name:"Исцеление",school:"restoration",cost:20,amount:25,stat:"health",starter:true,description:"Восстанавливает до 25 единиц здоровья героя.",symbol:"✚"},
 {id:"candlelight",name:"Свет свечи",school:"alteration",cost:20,duration:20000,starter:true,description:"Освещает карту на 20 секунд.",symbol:"✧"},
 {id:"fastHealing",name:"Быстрое лечение",school:"restoration",cost:35,amount:50,stat:"health",required:25,description:"Восстанавливает до 50 единиц здоровья. Требует 25 навыка восстановления.",symbol:"✦"},
 {id:"travellerBreath",name:"Дыхание путника",school:"alteration",cost:30,amount:25,stat:"stamina",required:25,description:"Восстанавливает до 25 единиц игровой выносливости. Требует 25 навыка изменения.",symbol:"◇"},
 {id:"flames",name:"Пламя",school:"destruction",future:true,description:"Запланировано для будущей боевой системы.",symbol:"✷"},
 {id:"sparks",name:"Искры",school:"destruction",future:true,description:"Запланировано для будущей боевой системы.",symbol:"ϟ"},
 {id:"clairvoyance",name:"Ясновидение",school:"illusion",future:true,description:"Запланировано для расширения магии.",symbol:"◈"},
 {id:"familiar",name:"Призыв фамильяра",school:"conjuration",future:true,description:"Запланировано для расширения магии и спутников.",symbol:"✧"}
]);
export const spellById=id=>spellBook.find(s=>s.id===id);
export function magicState(hero){
 const raw=hero?.spells,known=spellBook.filter(s=>!s.future&&(s.starter||Array.isArray(raw?.known)&&raw.known.includes(s.id))).map(s=>s.id);
 const hand=(key,fallback)=>raw&&Object.hasOwn(raw,key)?known.includes(raw[key])?raw[key]:null:fallback;
 return {known,left:hand("left","candlelight"),right:hand("right","healing")};
}
export function spellAvailability(hero,s,now){
 if(!s||s.future)return {status:"future",reason:"Пока не реализовано"};
 const known=magicState(hero).known.includes(s.id);
 if(!known)return skillValue(hero,s.school)>=s.required?{status:"learn",reason:"Можно изучить"}:{status:"locked",reason:"Требуется навык "+s.required};
 const v=vitalsAt(hero,now);
 if(s.stat&&v[s.stat]>=v["max"+s.stat[0].toUpperCase()+s.stat.slice(1)])return {status:"known",reason:"Характеристика уже полная",canCast:false};
 if(s.duration&&(hero.lightUntil||0)>now)return {status:"known",reason:"Заклинание уже действует",canCast:false};
 return {status:"known",canCast:v.magicka>=s.cost,reason:v.magicka>=s.cost?"Готово к применению":"Недостаточно магии"};
}
export function magicEffects(hero,now){return (hero?.lightUntil||0)>now?[{id:"candlelight",name:"Свет свечи",remaining:Math.ceil((hero.lightUntil-now)/1000),description:"Магическое освещение"}]:[];}
