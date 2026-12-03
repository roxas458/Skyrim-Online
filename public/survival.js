// Optional fantasy-game needs; all values are abstract game points.
import {goods,worldPosition,nearbyCity} from "./world.js";
import {regionalClimate} from "./regional-weather.js";
const clamp=n=>Math.min(100,Math.max(0,Number.isFinite(n)?n:0));
export const SURVIVAL_LIMIT=360000;
export const survivalEnabled=h=>h?.survival?.enabled===true;
export function survivalAt(h,now){
 const s=h?.survival;
 if(!survivalEnabled(h))return {enabled:false,hunger:0,fatigue:0,cold:0,updatedAt:now};
 const elapsed=Math.max(0,Math.min(SURVIVAL_LIMIT,now-(s.updatedAt??now))),hours=elapsed/60000;
 const position=worldPosition(h,now),town=!!nearbyCity(position),weather=regionalClimate(now,position);
 const walking=!!h.journey&&h.journey.end>now;
 const journey=h.journey,walkingHours=journey?Math.max(0,Math.min(now,journey.end)-Math.max(now-elapsed,journey.start))/60000:0;
 const warm=town&&!walking;
 const weatherRate=Math.max(1,Math.min(11,4+(weather.temperature<=0?3:weather.temperature>=15?-2:0)+(["Северный ветер","Лёгкий снег","Дождь"].includes(weather.weather)?2:0)));
 const insulation=h.equipped?.body==="furClothes"?.5:1;
 return {...s,enabled:true,hunger:clamp(s.hunger+hours*3),fatigue:clamp(s.fatigue+hours*2+walkingHours*3),cold:clamp(s.cold+hours*(warm?-8:weatherRate*insulation*(h.race===0?.5:1))),updatedAt:now};
}
export function survivalFood(item){
 const g=goods.find(g=>g.id===item);
 return g?.category==="food"?(["stew","beefStew","potatoSoup","salmonSoup","cabbageSoup","tomatoSoup"].includes(item)?30:18):0;
}
export function survivalRecovery(h,now){
 const s=survivalAt(h,now);return s.enabled?{health:s.cold>=70?.5:1,magicka:s.fatigue>=70?.5:1,stamina:s.hunger>=70||s.fatigue>=70?.5:1}:{health:1,magicka:1,stamina:1};
}
export function survivalCanSprint(h,now){const s=survivalAt(h,now);return !s.enabled||Math.max(s.hunger,s.fatigue,s.cold)<85;}
export function restoreSurvival(h,now){if(survivalEnabled(h)){h.survival=survivalAt(h,now);h.survival.fatigue=0;h.survival.cold=0;}}
