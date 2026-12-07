import {regions,regionFor} from "./regional-weather.js";
import {roadEncounters} from "./road-encounters.js";
import {eventAt} from "./world-events.js";
import {guilds,guildRecord} from "./data/guilds.js";
export function civicState(raw){
 const n=x=>Number.isSafeInteger(x)&&x>=0?x:0;
 return {supplies:n(raw?.supplies),completed:n(raw?.completed),shelter:n(raw?.shelter),archive:n(raw?.archive)};
}
export function civicGuilds(h,e){return guilds.filter(g=>g.city===e.region&&guildRecord(h,g.id));}
export function guildService(h,id){const n=h?.guildCivic?.[id];return Number.isSafeInteger(n)&&n>=0?n:0;}
export function regionalNews(place,now,progress=[]){
 const region=Object.hasOwn(regions,place)?place:regionFor(place),local=eventAt(place,now),events=roadEncounters(now).filter(e=>e.region===region),shared=events.find(e=>e.shared),p=progress.find(x=>x.id===shared?.id);
 return {region,name:regions[region].name,local:local?{title:local.title,text:local.news}:null,road:events.find(e=>!e.shared)||null,shared:shared?{...shared,count:p?.count||0,complete:(p?.count||0)>=shared.goal}:null,guilds:guilds.filter(g=>g.city===region)};
}
