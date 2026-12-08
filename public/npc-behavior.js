// Deterministic context decisions shared by server and browser. Local choices
// are evaluated at hour boundaries so path interpolation remains continuous.
import {distance,mapAspect} from "./world.js";
import {npcsAt,npcSchedule,roles} from "./npcs.js";
import {regionalClimate} from "./regional-weather.js";
import {wildlifeEntries,HABITAT_MARGIN} from "./wildlife.js";
import {predatorSpecies,warySpecies} from "./wildlife-behaviour.js";
import {nameHash} from "./data/tamriel-names.js";
export const BEHAVIOR_EPOCH=Date.UTC(2026,11,8);
const HOUR=60000,SAMPLE=15000,RANGE=.85,CELL=2;
const wildlifeCache=new Map(),companyCache=new Map();
const remember=(cache,key,value,limit)=>{cache.set(key,value);if(cache.size>limit)cache.delete(cache.keys().next().value);return value;};
export const severeWeather=w=>w.weather==="Северный ветер"||w.weather==="Дождь"||w.temperature<=-12;
const dangerous=a=>predatorSpecies.has(a.species)||a.species==="giant";
export function animalsNear(point,now){
 const t=Math.floor(now/SAMPLE)*SAMPLE,x=Math.floor(point.x/CELL),y=Math.floor(point.y/CELL),key=t+":"+x+":"+y;
 let entries=wildlifeCache.get(key);
 if(!entries){
  const center={x:(x+.5)*CELL,y:(y+.5)*CELL},reach=RANGE+(HABITAT_MARGIN+CELL/2)*Math.hypot(mapAspect,1);
  entries=remember(wildlifeCache,key,wildlifeEntries(t,h=>distance(h,center)<=reach).filter(a=>a.active&&a.category!=="aquatic"&&a.category!=="air"),256);
 }
 return entries.map(a=>({...a,range:distance(a.position,point)})).filter(a=>a.range<=RANGE).sort((a,b)=>a.range-b.range||a.id.localeCompare(b.id));
}
function companyAt(place,t){
 const key=place+":"+t;if(companyCache.has(key))return companyCache.get(key);
 return remember(companyCache,key,npcsAt(place).filter(n=>!n.travel&&!n.migration&&npcSchedule(n,t).activity==="Свободное время").length,512);
}
const decision=(id,label,reason,extra={})=>({id,label,reason,...extra});
export function chooseLeisure(npc,now,routine,anchors,publicRoom){
 if(!routine||now<BEHAVIOR_EPOCH)return routine;
 const t=Math.floor(now/HOUR)*HOUR,w=regionalClimate(t,npc.place),hour=w.hour,roll=nameHash(npc.id+":"+t),night=hour<7||hour>=22;
 const wrap=(id,label,venue,behavior,destinationKey)=>({...routine,id,label,venue,behavior,...(destinationKey?{destinationKey}:{})});
 const shelter=(reason,id="shelter",label="Греется у очага")=>publicRoom?wrap(id,label,"public",decision(id,label,reason)):wrap("quiet","Отдыхает возле дома","outdoor",decision("quiet","Отдыхает возле дома",reason),"home");
 // Keep regional obligations before optional leisure.
 if(["supplies","repair","herbs"].includes(routine.id)&&!severeWeather(w)&&!night)return routine;
 if(severeWeather(w)||night||w.weather==="Лёгкий снег"&&routine.venue==="outdoor"){
  return shelter(night?"Наступили сумерки или раннее утро":w.weather+" · "+w.temperature+" °C",night?"night-rest":"shelter",night?"Отдыхает в тепле":"Греется у очага");
 }
 if(routine.venue==="public"){
  if(companyAt(npc.place,t)>=4&&roll%3===0)return wrap("stories","Слушает рассказы соседей","public",decision("company","Ищет компанию","В поселении есть свободные жители"));
  return routine;
 }
 const preferred=hour%2===0?"leisure0":"leisure1",alternative=preferred==="leisure0"?"leisure1":"leisure0",point=anchors[preferred],animals=animalsNear(point,t);
 const threat=animals.find(a=>dangerous(a)&&a.range<=.65);
 if(threat){
  const reason="Рядом замечено существо: "+threat.name;
  if(publicRoom)return wrap("shelter","Ищет спокойное место в помещении","public",decision("caution","Уходит в помещение",reason,{target:threat.id}));
  const candidates=[alternative,"home"].map(key=>({key,range:distance(anchors[key],threat.position)})).sort((a,b)=>b.range-a.range);
  return wrap("quiet","Выбирает другое место для отдыха","outdoor",decision("caution","Меняет место отдыха",reason,{target:threat.id}),candidates[0].range>threat.range?candidates[0].key:preferred);
 }
 const animal=animals.find(a=>warySpecies.has(a.species)||a.category==="domestic");
 if(animal&&roll%3!==0)return wrap("observe","Наблюдает за животными","outdoor",decision("observe","Наблюдает за природой","Поблизости: "+animal.name,{target:animal.id}),preferred);
 return routine;
}
// Travellers retain their exact scheduled routes and synchronized rendezvous;
// observations affect attention and displayed intent, not velocity or availability.
export function travelBehavior(npc,motion,now){
 if(now<BEHAVIOR_EPOCH||!motion.travelling)return null;
 const w=regionalClimate(now,motion.position),threat=animalsNear(motion.position,now).find(a=>dangerous(a)&&a.range<=.65);
 if(threat)return decision("alert","Настороженно наблюдает","Поблизости: "+threat.name,{target:threat.id});
 if(motion.camp)return decision("company","Общается на привале",severeWeather(w)?"Отдыхает вместе с путником; "+w.weather:"Встретил другого путешественника");
 if(severeWeather(w))return decision("weather","Учитывает непогоду",w.weather+" · "+w.temperature+" °C");
 if(w.hour<6||w.hour>=22)return decision("night","Следит за окрестностями","Путешествует в темноте");
 const animal=animalsNear(motion.position,now).find(a=>warySpecies.has(a.species));
 if(animal)return decision("observe","Замечает животное","Поблизости: "+animal.name,{target:animal.id});
 return null;
}
export function postponeFieldTrip(now,place){
 return now>=BEHAVIOR_EPOCH&&[0,6*HOUR].some(delta=>severeWeather(regionalClimate(now+delta,place)));
}
