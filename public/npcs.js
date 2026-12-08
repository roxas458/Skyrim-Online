import {cities,climate,goods,location} from "./world.js";
import {courts,merchants} from "./lore.js";
import {inns} from "./settlements.js";
import {localResidents,inhabitedLocations,localProfile} from "./location-development.js";
import {villageResidents} from "./data/npcs/villages.js";
import {travellerProfiles} from "./data/npcs/travellers.js";
import {professions,generatedPopulation} from "./data/npcs/population.js";
import {storyCharacters} from "./data/story-characters.js";
import {canonicalIdentity} from "./data/npcs/canonical.js";
import {commanderResidents} from "./data/npcs/commanders.js";
import {atlasResidentProfiles} from "./data/npcs/atlas-residents.js";
import {wildernessResidents,wildernessProfessions} from "./data/npcs/wilderness.js";
import {factionResidents,factionProfessions} from "./data/npcs/faction-members.js";
import {generatedIdentity} from "./data/tamriel-names.js";
// All dialogue and daily schedules are original adaptations; capital names reuse existing lore.
export const roles={
 ...professions,
 ...wildernessProfessions,
 ...factionProfessions,
 commander:{name:"Командование",work:"Приём в штабе",bio:"Представитель командования фракции.",start:9,end:18,topic:"Владениям нужны спокойствие и доверие жителей."},
 jarl:{name:"Ярл",work:"Приём посетителей",bio:"Управляет владением и принимает обращения жителей.",start:9,end:17,topic:"Владению нужны спокойные дороги и надёжные поставки."},
 steward:{name:"Управляющий",work:"Дела владения",bio:"Ведёт хозяйственные дела двора и следит за поставками.",start:8,end:18,topic:"Каждый контракт важен для благополучия владения."},
 guard:{name:"Хускарл",work:"Дежурство",bio:"Служит при дворе и следит за порядком.",start:7,end:19,topic:"Держись известных дорог и учитывай погоду."},
 mage:{name:"Придворный маг",work:"Исследования",bio:"Изучает магию, книги и природные явления.",start:10,end:19,topic:"Даже знакомые растения могут скрывать удивительные свойства.",item:"herb"},
 thane:{name:"Тан",work:"Дела владения",bio:"Занимается делами владения и помогает двору.",start:9,end:17,topic:"Доверие жителей не появляется само собой.",item:"bread"},
 merchant:{name:"Торговец",work:"Торговля",bio:"Ведёт лавку и пополняет ассортимент товаров.",start:8,end:18,topic:"Путешественники привозят новости вместе с товарами.",item:"linen"},
 inn:{name:"Трактирщик",work:"Приём гостей",bio:"Принимает путников и готовит провизию.",start:10,end:23,topic:"У очага можно узнать, что происходит в соседних владениях.",item:"apple"},
 resident:{name:"Местный житель",work:"Работа",bio:"Живёт во владении и занят собственными делами.",start:8,end:17,topic:"У каждого места есть своя история.",item:"bread"},
 worker:{name:"Работник",work:"Работа",bio:"Занимается хозяйством поселения.",start:7,end:17,topic:"Даже небольшая помощь облегчает долгий рабочий день.",item:"hide"},
 farmer:{name:"Фермер",work:"Работа на земле",bio:"Выращивает припасы для поселения.",start:6,end:17,topic:"Погода в этих местах часто меняет планы.",item:"wheat"},
 miner:{name:"Горняк",work:"Добыча руды",bio:"Работает в местном руднике.",start:7,end:18,topic:"Поставки материалов помогают всему поселению.",item:"iron"}
};
const residents=[];
function add(place,key,name,role,workplace,extra={}){
 if(!name)return;
 residents.push({id:place+"-"+key,place,name,role,workplace,...extra});
}
for(const c of cities){
 const p=courts[c.id],m=merchants[c.id],inn=inns[c.id];
 add(c.id,"jarl",p.jarl,"jarl",p.palace,{topic:p.line});
 add(c.id,"steward",p.steward,"steward",p.palace);
 add(c.id,"guard",p.housecarl,"guard",p.palace);
 add(c.id,"mage",p.mage,"mage",p.palace);
 p.thanes.forEach((name,i)=>add(c.id,"thane"+i,name,"thane",p.palace));
 add(c.id,"merchant",m.name,"merchant",m.shop);
 add(c.id,"inn",inn[1],"inn",inn[0]);
 add(c.id,"resident",c.npc,"resident","Городские улицы",{bio:"Местный "+c.role+".",rumor:c.rumor,legacy:true});
}
for(const [place,list] of Object.entries(villageResidents))for(const [id,name,role,workplace] of list)add(place,id,name,role,workplace);
for(const travel of travellerProfiles)add(travel.place,"traveller",travel.name,"resident","Окрестности поселения",{travel,bio:"Путешественник из родного поселения. "+travel.purpose+" — часть обычной жизни."});
const places=[...cities.map(c=>c.id),...Object.keys(villageResidents)];
for(const [i,place] of places.entries())residents.push(...generatedPopulation(place,i,i<cities.length));
residents.push(...localResidents,...storyCharacters);
for(const [id,c] of Object.entries(commanderResidents)){
 const old=residents.find(n=>n.id===c.npcId);
 if(old){Object.assign(old,{commander:id,warSide:c.side});continue;}
 residents.push({id:c.npcId,place:c.place,name:c.name,role:"commander",workplace:c.workplace,race:c.race,sex:c.sex,canonical:true,commander:id,warSide:c.side,bio:c.title+" · Имперский легион."});
}
places.push(...inhabitedLocations.map(p=>p.id));
// Reserve known names first, then assign unique race-aware original identities.
const usedNames=new Set();
for(const n of residents){const c=canonicalIdentity(n);if(c)Object.assign(n,c);if(n.canonical||(!n.generated&&!n.travel))usedNames.add(n.name);}
for(const n of residents){
 if(n.canonical||n.storyCharacter)continue;
 if(atlasResidentProfiles[n.id])continue;
 if(n.generated||n.travel)Object.assign(n,generatedIdentity(n,location(n.place)?.hold||n.place,usedNames,location(n.place)?.type==="stronghold"));
 else if(n.legacy){n.race=0;n.sex=["whiterun","morthal","dawnstar","winterhold","riften"].includes(n.place)?1:0;}
}
// Assign authored identities after old residents so existing generated names stay stable.
for(const n of residents){const p=atlasResidentProfiles[n.id];if(!p)continue;if(usedNames.has(p.name))throw Error("Duplicate authored NPC name: "+p.name);usedNames.add(p.name);Object.assign(n,p);}
// Append after the old naming pass, so all established names and family slots remain stable.
for(const n of wildernessResidents()){Object.assign(n,generatedIdentity(n,n.place,usedNames));residents.push(n);}
for(const c of cities){const n={id:c.id+"-inn-night",place:c.id,name:"Ночной трактирщик",role:"inn",workplace:inns[c.id][0],nightInn:true,sex:0};Object.assign(n,generatedIdentity(n,c.id,usedNames));residents.push(n);}
for(const n of factionResidents()){Object.assign(n,generatedIdentity(n,n.place,usedNames));residents.push(n);}
export const npcs=Object.freeze(residents);
const byId=new Map(npcs.map(n=>[n.id,n])),byPlace=new Map(places.map(p=>[p,Object.freeze(npcs.filter(n=>n.place===p))]));
export const npcById=id=>byId.get(id);
export const npcsAt=place=>byPlace.get(place)||[];

export const worldDay=now=>Math.floor(now/1440000);
export const npcSchedule=(npc,now)=>{
 const r=roles[npc.role],hour=climate(now).hour;
 if(npc.nightInn){if(hour>=23||hour<10)return {activity:r.work,location:npc.workplace,available:true,until:10};if(hour<17)return {activity:"Отдыхает",location:"Личные покои / дом",available:false,until:17};return {activity:"Свободное время",location:"Окрестности поселения",available:true,until:23};}
 if(hour>=r.start&&hour<r.end)return {activity:r.work,location:npc.workplace,available:true,until:r.end};
 const sleepStart=npc.role==="inn"?1:22,sleepEnd=npc.role==="inn"?8:6;
 const sleeping=sleepStart<sleepEnd?hour>=sleepStart&&hour<sleepEnd:hour>=sleepStart||hour<sleepEnd;
 if(sleeping)return {activity:"Отдыхает",location:"Личные покои / дом",available:false,until:sleepEnd};
 return {activity:"Свободное время",location:npc.role==="jarl"||npc.role==="steward"?"Двор":"Окрестности поселения",available:true,until:hour<r.start?(npc.role==="inn"&&hour<sleepStart?sleepStart:r.start):sleepStart};
};
export const memoryFor=(hero,id)=>hero?.npcMemory?.[id]||{meetings:0,trust:0,lastDay:null,lastTopic:null,task:null};
export const trustName=n=>n>=10?"Друг":n>=5?"Союзник":n>=1?"Знакомый":"Незнакомец";
export const topics={greeting:"Поздороваться",life:"Расскажи о себе",rumor:"Что нового?",work:"Чем помочь?"};
export function npcTask(npc){
 const custom=atlasResidentProfiles[npc.id]?.task;
 const id=custom?.item||roles[npc.role].item;if(!id)return null;
 const item=goods.find(g=>g.id===id);if(!item)return null;
 if(custom)return {id:npc.id,item:id,name:item.name,quantity:custom.quantity,gold:custom.quantity*item.base+12,xp:10,title:custom.title};
 return {id:npc.id,item:id,name:item.name,quantity:2,gold:2*item.base+12,xp:10,title:npc.localResident?localProfile(npc.place).industry+" · "+npc.name:"Припасы для "+npc.name};
}
export function npcReply(npc,memory,topic){
 const r=roles[npc.role];
 if(topic==="life")return npc.bio||r.bio;
 if(topic==="rumor")return npc.rumor||npc.topic||r.topic;
 if(topic==="work")return memory.task==="done"?"Спасибо за помощь. Я её не забыл.":memory.task==="active"?"Я всё ещё жду обещанные припасы.":npcTask(npc)?(atlasResidentProfiles[npc.id]?.task.request||"Мне пригодятся небольшие запасы. Если есть время, помоги с поставкой."):"Пока особых просьб нет. Поговори с другими жителями.";
 return memory.trust>=10?"Рад снова тебя видеть, друг.":memory.meetings>1?"С возвращением, путник. Помню нашу беседу.":"Добро пожаловать. Чем могу помочь?";
}
