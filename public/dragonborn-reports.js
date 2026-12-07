// Original, non-authoritative accounts of the opening era. No future plot outcomes.
import {location,city} from "./world.js";
import {npcs} from "./npcs.js";
import {npcTravelPlan} from "./npc-movement.js";
import {TRAVEL_CYCLE} from "./npc-travel.js";
import {caravans,scheduledCaravanPlan,CARAVAN_CYCLE} from "./caravans.js";
import {WORLD_DAY} from "./world-calendar.js";
const report=(id,origin,title,kind,text)=>Object.freeze({id,origin,title,kind,text});
export const legendReports=Object.freeze([
 report("helgen","falkreath","Вести из Хелгена","Пересказ свидетельств","Путники говорят о драконе над Хелгеном. Они не называют имени человека, покинувшего крепость."),
 report("riverwood","riverwood","Разговоры на Белой реке","Слух","В Ривервуде обсуждают приезжих с юга. Одни связывают их с древними преданиями, другие не верят таким выводам."),
 report("whiterun","whiterun","Разговоры у очага","Слух","В Вайтране всё чаще звучит слово Драконорождённый. Пока никто из рассказчиков не предъявил достоверного подтверждения личности."),
 report("college","winterhold","Заметка о древних преданиях","Толкование","Учёные напоминают, что предания о Драконорождённых не доказывают, кто именно является Последним Драконорождённым."),
 report("legion","solitude","Мнение представителей Империи","Мнение","При дворе предпочитают отделять сведения о Хелгене от догадок о личности Драконорождённого."),
 report("stormcloaks","windhelm","Разговоры в Истмарке","Мнение","Среди сторонников независимости обсуждают северные предания. Из этих разговоров нельзя установить судьбу Драконорождённого."),
 report("roads","riften","Рассказы торговцев","Слух","Купцы слышали противоречивые версии о путниках с запада. Ни одна из версий не устанавливает личность Драконорождённого."),
 report("reach","markarth","Сомнения летописцев Предела","Толкование","Местные исследователи предупреждают: старинная легенда сама по себе не подтверждает современное событие.")
]);
const byId=new Map(legendReports.map(r=>[r.id,r]));
const travellers=npcs.filter(n=>n.travel||n.migration);
const mod=(n,m)=>((n%m)+m)%m;
const hash=s=>[...s].reduce((n,c)=>(Math.imul(n,31)+c.charCodeAt(0))>>>0,0);
const hold=place=>city(place)?place:location(place)?.hold;
export function legendReportsAt(place,now){
 if(!location(place)||!Number.isFinite(now))return [];
 const result=new Map();
 function add(r,from,arrived,carrier,channel){
  const old=result.get(r.id);if(!old||arrived>old.arrived)result.set(r.id,{...r,place,from,arrived,carrier,channel});
 }
 for(const r of legendReports)if(r.origin===place||hold(r.origin)===hold(place))add(r,r.origin,Math.floor(now/WORLD_DAY)*WORLD_DAY,"Местные рассказы","local");
 function transfer(from,depart,arrive,carrier,channel){
  if(arrive>now||now-arrive>=14*WORLD_DAY||depart>arrive)return;
  // Direct hand-off only: reports travel from the source region, not speculative chained routes.
  for(const r of legendReports)if(hold(r.origin)===hold(from)&&!result.has(r.id)||hold(r.origin)===hold(from)&&result.get(r.id).channel!=="local")add(r,from,arrive,carrier,channel);
 }
 for(const n of travellers){
  const p=npcTravelPlan(n);if(!p||(p.from!==place&&p.to!==place))continue;
  const start=now-mod(now+p.offset,TRAVEL_CYCLE);
  for(const s of [start-2*TRAVEL_CYCLE,start-TRAVEL_CYCLE,start]){
   if(p.to===place)transfer(p.from,s+p.depart,s+p.arrive,n.name,"traveller");
   if(p.from===place)transfer(p.to,s+p.returnAt,s+p.homeAt,n.name,"traveller");
  }
 }
 for(const c of caravans)if(c.from===place||c.to===place){
  let p=scheduledCaravanPlan(c,now);
  for(let i=0;i<4;i++){
   if(c.to===place)transfer(c.from,p.start+p.depart,p.start+p.arrive,c.name,"caravan");
   if(c.from===place)transfer(c.to,p.start+p.returnAt,p.start+p.homeAt,c.name,"caravan");
   p=scheduledCaravanPlan(c,p.start-1);
  }
 }
 return [...result.values()].sort((a,b)=>a.channel==="local"&&b.channel!=="local"?-1:b.channel==="local"&&a.channel!=="local"?1:b.arrived-a.arrived||a.id.localeCompare(b.id));
}
export function legendReportFor(npc,place,now){
 const reports=legendReportsAt(place,now);if(!reports.length)return null;
 const preferred=npc.commander||["jarl","steward","guard"].includes(npc.role)?reports.filter(r=>r.kind==="Мнение"):["mage","scribe"].includes(npc.role)?reports.filter(r=>r.kind==="Толкование"):npc.travel||npc.migration||["inn","merchant"].includes(npc.role)?reports.filter(r=>r.channel!=="local"):[];
 const pool=preferred.length?preferred:reports;
 return pool[hash(npc.id+":"+Math.floor(now/WORLD_DAY))%pool.length];
}
export function reportLine(r){
 if(!r)return null;
 const prefix=r.channel==="local"?"Местные вести":r.channel==="caravan"?"С обозом «"+r.carrier+"»": "От путника «"+r.carrier+"»";
 return prefix+" · "+location(r.from).name+". "+r.text+" ("+r.kind+"; не подтверждает личность.)";
}
export function rememberLegendReport(h,npc,r,now){
 if(!r||!byId.has(r.id))return;
 const old=h.dragonbornReports?.[r.id];
 h.dragonbornReports={...h.dragonbornReports,[r.id]:{id:r.id,place:r.place,from:r.from,carrier:r.carrier,channel:r.channel,arrived:r.arrived,npc:npc.id,heard:old?.heard??now}};
}
export function knownLegendReports(h){
 return Object.entries(h?.dragonbornReports||{}).flatMap(([id,r])=>{const base=byId.get(id);return base&&r&&location(r.place)&&location(r.from)&&Number.isFinite(r.heard)?[{...r,...base}]:[];}).sort((a,b)=>b.heard-a.heard||a.id.localeCompare(b.id));
}
