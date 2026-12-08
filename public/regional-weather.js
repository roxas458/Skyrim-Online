import {cities,city,location,distance,climate} from "./world.js";
import {calendarAt,WORLD_HOUR} from "./world-calendar.js";
export const regions=Object.freeze({
 whiterun:{name:"Вайтран",base:9,wet:1,wind:2},solitude:{name:"Хаафингар",base:6,wet:3,wind:3},markarth:{name:"Предел",base:7,wet:1,wind:2},morthal:{name:"Хьялмарк",base:4,wet:4,wind:1},dawnstar:{name:"Белый Берег",base:-2,wet:2,wind:4},winterhold:{name:"Винтерхолд",base:-6,wet:1,wind:5},windhelm:{name:"Истмарк",base:-1,wet:2,wind:3},riften:{name:"Рифт",base:12,wet:2,wind:1},falkreath:{name:"Фолкрит",base:11,wet:3,wind:1}
});
const hash=s=>[...s].reduce((n,c)=>Math.imul(n^c.charCodeAt(0),16777619)>>>0,2166136261);
export function regionFor(value){
 if(typeof value==="string"){if(Object.hasOwn(regions,value))return value;value=location(value);}
 if(!value||!Number.isFinite(value.x)||!Number.isFinite(value.y))return "whiterun";
 return cities.reduce((best,c)=>distance(value,c)<distance(value,best)?c:best,cities[0]).id;
}
export function regionalClimate(now,place){
 const region=regionFor(place),p=regions[region],date=calendarAt(now),hour=date.hour;
 const slot=Math.floor(now/(6*WORLD_HOUR)),roll=hash(region+":"+slot)%100;
 const seasonal={winter:-10,spring:1,summer:10,autumn:-2}[date.seasonId],daily=hour>=6&&hour<18?3:-3;
 const temperature=p.base+seasonal+daily+(hash("temp:"+region+":"+slot)%5)-2;
 const weather=roll<p.wet*8?(temperature<=0?"Лёгкий снег":"Дождь"):roll<p.wet*8+p.wind*5?"Северный ветер":roll<50?(p.wet>=3?"Туман":"Облачно"):roll<76?"Облачно":"Ясно";
 return {...climate(now),weather,region,regionName:p.name,temperature,season:date.season,seasonId:date.seasonId};
}
// Relative changes to abstract game production and household demand only.
export function seasonalEconomy(place,now){
 const c=regionalClimate(now,place),food=c.seasonId==="winter"?.70:c.seasonId==="autumn"?1.25:c.seasonId==="summer"?1.15:1;
 return {food,ingredients:c.seasonId==="winter"?.65:c.seasonId==="summer"?1.2:1,materials:c.weather==="Северный ветер"?.85:1,extraFoodDemand:c.seasonId==="winter"?1:0};
}
