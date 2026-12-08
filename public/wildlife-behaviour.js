import {WORLD_HOUR,WORLD_DAY} from "./world-calendar.js";
export const behaviourLabels=Object.freeze({"seek-food":"Идёт к кормовому угодью","seek-water":"Идёт к водопою",shelter:"Ищет укрытие",rest:"Отдыхает",feed:"Ищет пищу",graze:"Пасётся",water:"Пьёт воду",roam:"Перемещается",watch:"Наблюдает за окрестностями",herd:"Присматривает за стадом",pack:"Держится со стаей",home:"Держится у хозяйства",swim:"Плывёт",fly:"Парит"});
const windows={day:[[6,19]],night:[[0,6],[19,24]],twilight:[[0,9],[16,24]]};
export function routineClock(cycle,now){
 const ranges=windows[cycle]||windows.day,day=Math.floor(now/WORLD_DAY),hour=(now-day*WORLD_DAY)/WORLD_HOUR;
 const duration=ranges.reduce((n,[a,b])=>n+b-a,0),elapsed=ranges.reduce((n,[a,b])=>n+Math.max(0,Math.min(hour,b)-a),0);
 return {hour,active:ranges.some(([a,b])=>hour>=a&&hour<b),clock:(day*duration+elapsed)*WORLD_HOUR};
}
export function activityFor(s,category,group,now){
 const {hour,active}=routineClock(s.cycle,now);if(!active)return "rest";
 if(s.id==="giant")return "herd";
 if(category==="aquatic")return "swim";
 if(category==="air")return "fly";
 if(category==="domestic")return hour>=11&&hour<14?"feed":"home";
 if(s.id==="mammoth"||["deer","elk","goat"].includes(s.id))return hour>=11&&hour<13?"water":"graze";
 if(group&&["wolf","skeever"].includes(s.id))return "pack";
 if(s.temperament==="Территориальный")return "watch";
 return hour%4<2?"feed":"roam";
}
export const predatorSpecies=new Set(["wolf","bear","snowbear","cavebear","sabercat","snowsabercat","frostspider","troll","frosttroll"]);
export const warySpecies=new Set(["hare","fox","snowfox","deer","elk","goat","chicken"]);
export const groupSpecies=new Set(["wolf","skeever","deer","elk","goat","horker","cow","chicken","salmon","slaughterfish","mudcrab"]);
export const reactionLabels=Object.freeze({calm:"Спокойно",wary:"Насторожилось",alert:"Следит за приближением",curious:"Проявляет любопытство",rest:"Отдыхает"});
