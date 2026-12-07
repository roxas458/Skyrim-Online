import {cities,city,location,goods,currentLocation} from "./world.js";
import {guildRecord} from "./data/guilds.js";
import {regionalById} from "./data/regional-lore.js";
import {readingProgress,loreById} from "./books.js";
import {availableCount} from "./settlements.js";
import {calendarAt} from "./world-calendar.js";
import {communityPlaces} from "./community-economy.js";
export const WAR_SIDES=Object.freeze({legion:{name:"Имперский легион",home:"solitude"},stormcloaks:{name:"Братья Бури",home:"windhelm"},neutral:{name:"Нейтралитет",home:null}});
const imperial=new Set(["solitude","markarth","morthal","falkreath"]);
const rebels=new Set(["windhelm","riften","dawnstar","winterhold"]);
const clamp=(n,min,max)=>Math.max(min,Math.min(max,n));
export const WAR_DAILY_LIMIT=3;
export const WAR_MISSIONS=Object.freeze({
 petition:{name:"Содействие владению",description:"Внеси 12 септимов в фонд местного представительства.",goldCost:12,points:9,stability:-2,xp:5,side:true},
 relief:{name:"Помощь жителям",description:"Передай три буханки хлеба в общественные запасы.",item:"bread",quantity:3,points:0,stability:9,gold:5,xp:5,treasury:12,local:true,food:6},
 repair:{name:"Восстановление хозяйства",description:"Передай две единицы льняной ткани для местных хозяйств.",item:"linen",quantity:2,points:0,stability:7,gold:6,xp:6,treasury:14,local:true,materials:4},
 chronicle:{name:"Хроника владения",description:"Прочитай местную хронику полностью и передай запись в архив. Один раз на владение.",points:5,stability:3,xp:8,once:true},
 mediation:{name:"Собрание жителей",description:"Внеси 8 септимов на проведение открытого собрания местной общины.",goldCost:8,points:0,stability:6,xp:4,local:true},
 rebuild:{name:"Восстановление общинных зданий",description:"Передай две единицы железа на ремонт общественных помещений.",item:"iron",quantity:2,points:0,stability:10,gold:8,xp:7,treasury:20,materials:6,prosperity:2,local:true,rebuild:true}
});
export function warSide(h){
 const a=!!guildRecord(h,"legion")||h?.faction===WAR_SIDES.legion.name,b=!!guildRecord(h,"stormcloaks")||h?.faction===WAR_SIDES.stormcloaks.name;
 return a&&!b?"legion":b&&!a?"stormcloaks":"neutral";
}
export const holdControl=score=>score>=25?"legion":score<=-25?"stormcloaks":"neutral";
export const warTotals=state=>Object.values(state.holds).reduce((out,h)=>(out[holdControl(h.score)]++,out),{legion:0,stormcloaks:0,neutral:0});
export function seedCivilWar(day){
 return {day,phase:"campaign",winner:null,streak:{side:null,days:0},holds:Object.fromEntries(cities.map(c=>[c.id,{score:imperial.has(c.id)?65:rebels.has(c.id)?-65:0,stability:75,contributions:0,relief:0}])),history:[]};
}
const record=(s,event)=>{s.history=[...s.history,event].slice(-30);};
export function applyWarInfluence(state,hold,side,mission){
 const h=state.holds[hold],before=holdControl(h.score);
 if(state.phase==="campaign"&&side!=="neutral")h.score=clamp(h.score+(side==="legion"?1:-1)*mission.points,-100,100);
 h.stability=clamp(h.stability+mission.stability,0,100);h.contributions++;
 if(mission.treasury)h.relief++;
 const after=holdControl(h.score);if(before!==after)record(state,{day:state.day,type:"control",hold,side:after});
}
export function advanceCivilWarState(raw,day){
 const s=structuredClone(raw);if(day<=s.day)return s;
 // Daily abstract political drift. Bound catch-up, without replaying years of idle days.
 if(day-s.day>30)s.day=day-30;
 for(let d=s.day+1;d<=day;d++){
  s.day=d;
  for(const [id,h] of Object.entries(s.holds)){
   const before=holdControl(h.score);
   if(s.phase==="campaign"){
    const drift=((d+id.split("").reduce((n,c)=>n+c.charCodeAt(0),0))%5)-2;
    h.score=clamp(h.score+drift,-100,100);
    h.stability=clamp(h.stability+(holdControl(h.score)==="neutral"?-2:1),0,100);
   }else h.stability=clamp(h.stability+3,0,100);
   const after=holdControl(h.score);if(before!==after)record(s,{day:d,type:"control",hold:id,side:after});
  }
  if(s.phase==="campaign"){
   const totals=warTotals(s),side=totals.legion>=7?"legion":totals.stormcloaks>=7?"stormcloaks":null;
   s.streak={side,days:side?(s.streak.side===side?s.streak.days+1:1):0};
   if(side&&s.streak.days>=3&&s.campaignMode!=="chapters"){s.phase="reconstruction";s.winner=side;record(s,{day:d,type:"victory",side});}
  }
 }
 return s;
}
export function warRecord(hero,day){
 const raw=hero?.civilWar||{},same=raw.day===day;
 return {day,total:Number.isSafeInteger(raw.total)?raw.total:0,service:Number.isSafeInteger(raw.service)?raw.service:0,done:same&&Array.isArray(raw.done)?raw.done:[],archives:Array.isArray(raw.archives)?raw.archives:[]};
}
export function warRank(points){return points>=120?"Хранитель владений":points>=60?"Поверенный":points>=25?"Представитель":points>=10?"Доброволец":"Новичок";}
export const provinceHold=place=>city(place)?.id||location(place)?.hold||null;
export function warMissionReason(hero,state,hold,id,now,place=hold){
 const mission=WAR_MISSIONS[id];if(!hero)return "Войди в игру.";
 if(!city(hold)||!Object.hasOwn(WAR_MISSIONS,id)||!mission||!communityPlaces.includes(place)||provinceHold(place)!==hold)return "Поручение не найдено.";
 if(place!==hold&&!mission.local)return "Это поручение доступно только в столице владения.";
 if(mission.rebuild&&state.phase!=="reconstruction"&&state.holds[hold].stability>=60)return "Работы открываются при устойчивости ниже 60 или после завершения кампании.";
 const side=warSide(hero),r=warRecord(hero,calendarAt(now).absoluteDay);
 if(hero.journey||hero.interior||hero.combat?.status==="active"||hero.justice?.sentence||currentLocation(hero)?.id!==place)return "Прибудь в выбранное поселение и выйди на улицу.";
 if(mission.side&&(side==="neutral"||state.phase!=="campaign"))return "Доступно участникам одной из сторон во время кампании.";
 if(r.done.length>=WAR_DAILY_LIMIT)return "Суточный предел поручений достигнут.";
 if(r.done.includes(hold))return "Поручение этого владения сегодня уже выполнено.";
 if(mission.once){const book=regionalById(hold)?.book;if(r.archives.includes(hold))return "Хроника уже передана.";if(!book||readingProgress(hero,book)<loreById(book).pages.length)return "Прочитай региональную хронику полностью.";}
 if(mission.goldCost&&hero.gold<mission.goldCost)return "Не хватает септимов.";
 if(mission.item&&availableCount(hero,mission.item)<mission.quantity)return "Не хватает свободных припасов.";
 return null;
}
