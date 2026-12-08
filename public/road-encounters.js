import {wildernessEncounters} from "./wilderness-encounters.js";
import {roadGraph} from "./roads.js";
import {routeSample} from "./route-geometry.js";
import {regions,regionFor} from "./regional-weather.js";
import {distance,worldPosition} from "./world.js";
export const ENCOUNTER_WINDOW=360000,ENCOUNTER_RADIUS=1.1;
const hash=s=>[...s].reduce((n,c)=>Math.imul(n^c.charCodeAt(0),16777619)>>>0,2166136261);
export const encounterTypes=Object.freeze({
 traveler:{title:"Странствующий летописец",symbol:"✎",text:"«Собираю предания девяти владений. Не расскажешь, что видел в пути?»",action:"Обменяться рассказами",xp:5,gold:3,moving:true},
 merchant:{title:"Странствующий торговец",symbol:"◇",text:"«Привёз немного припасов с соседнего рынка. Может, что-нибудь пригодится?»",action:"Купить припасы",moving:true},
 lost:{title:"Путник у развилки",symbol:"?",text:"«Перепутал дороги на своей карте. Поможешь сверить названия поселений?»",action:"Помочь с картой",xp:6,gold:5},
 discovery:{title:"Древняя дорожная плита",symbol:"✧",text:"На камне сохранились строки старого стихотворения. Можно записать их в дневник.",action:"Записать находку",xp:7,gold:0,item:"noteRuin"},
 shelter:{title:"Общий дорожный очаг",symbol:"⌂",text:"Жители собирают припасы для общего привала. Два путешественника могут пополнить запас хлеба.",item:"bread",quantity:2,goal:2,xp:8,gold:16,shared:true},
 archive:{title:"Региональная летопись",symbol:"▤",text:"Писцы собирают материалы для новой летописи дорог. Нужна помощь двух путешественников.",item:"linen",quantity:2,goal:2,xp:8,gold:18,shared:true}
});
const personal=["traveler","merchant","lost","discovery"],shared=["shelter","archive"];
const stock=[{item:"bread",quantity:2,price:7},{item:"water",quantity:2,price:5},{item:"herb",quantity:2,price:8},{item:"linen",quantity:1,price:6}];
let buckets;
function edgesFor(region){
 if(!buckets){const edges=roadGraph().edges.filter(e=>e.length>=1.8);buckets=Object.fromEntries(Object.keys(regions).map(k=>[k,edges.filter(e=>regionFor(routeSample(e.points,.5).position)===k)]));for(const k of Object.keys(buckets))if(!buckets[k].length)buckets[k]=edges.filter(e=>e.a===k||e.b===k);}
 return buckets[region];
}
export function roadEncounters(now){
 const slot=Math.floor(now/ENCOUNTER_WINDOW),start=slot*ENCOUNTER_WINDOW,end=start+ENCOUNTER_WINDOW;
 return Object.keys(regions).flatMap((region,i)=>[false,true].flatMap(common=>{
  const pool=edgesFor(region);if(!pool.length)return [];
  const type=common?shared[(slot+i)%2]:personal[(slot+i)%4],def=encounterTypes[type],id=region+"~"+slot+"~"+type,edge=pool[hash(id)%pool.length];
  const phase=(now-start)/ENCOUNTER_WINDOW,fraction=def.moving?.24+.52*phase:.5;
  return [{...def,id,type,region,regionName:regions[region].name,start,end,position:routeSample(edge.points,fraction).position,road:edge.a+" — "+edge.b,routeName:roadGraph().nodes.get(edge.a).name+" — "+roadGraph().nodes.get(edge.b).name,...(type==="merchant"?{offer:stock[hash(id+":stock")%stock.length]}:{})}];
 }));
}
export function worldEncounters(now){return [...roadEncounters(now),...wildernessEncounters(now)];}
export function encounterById(id,now){return typeof id==="string"&&id.length<100?worldEncounters(now).find(e=>e.id===id)||null:null;}
export function nearRoadEncounter(h,e,now){return !!h&&!!e&&!h.interior&&!h.justice?.sentence&&h.combat?.status!=="active"&&distance(worldPosition(h,now),e.position)<=ENCOUNTER_RADIUS;}
export function encounterRecord(h,id){return Object.hasOwn(h?.roadEncounterLog||{},id)?h.roadEncounterLog[id]:null;}
export function recentEncounters(h){return Object.values(h?.roadEncounterLog||{}).sort((a,b)=>b.time-a.time).slice(0,40);}
export function nearbyRoadEncounters(h,now){return worldEncounters(now).filter(e=>nearRoadEncounter(h,e,now));}
