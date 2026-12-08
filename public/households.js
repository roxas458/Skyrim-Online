// Original adult NPC households. Stable membership, not random on login.
import {npcs,npcsAt} from "./npcs.js";
const names=["Вересковый очаг","Серебряная ветвь","Старый дуб","Тихий ручей","Северная звезда"];
const places=[...new Set(npcs.filter(n=>n.generated).map(n=>n.place))];
const byMember=new Map(),byId=new Map(),byPlace=new Map(),friends=new Map();
for(const place of places){
 const residents=npcsAt(place).filter(n=>n.generated).sort((a,b)=>a.id.localeCompare(b.id));
 const homes=[];
 for(let i=0;i<residents.length;i+=4){
  const members=Object.freeze(residents.slice(i,i+4));
  const household=Object.freeze({id:place+"-home-"+(i/4+1),place,name:i>=4&&members.every(n=>n.task)?(members[0].race===9?"Речной очаг":members[0].name.split(" ").slice(1).join(" ")||names[i/4]):names[i/4],members});
  homes.push(household);byId.set(household.id,household);
  for(const n of members)byMember.set(n.id,household);
 }
 byPlace.set(place,Object.freeze(homes));
 // Each member has a reciprocal friendship with the corresponding member of a neighbouring household.
 for(let i=0;i+1<homes.length;i+=2){
  for(let j=0;j<homes[i].members.length;j++){
   const a=homes[i].members[j],b=homes[i+1].members[j];if(!b)continue;
   friends.set(a.id,b);friends.set(b.id,a);
  }
 }
}
export const households=Object.freeze([...byId.values()]);
export const householdById=id=>byId.get(id);
export const householdFor=id=>byMember.get(id)||null;
export const householdsAt=place=>byPlace.get(place)||[];
export const friendFor=id=>friends.get(id)||null;
export function relationsFor(npc){
 const h=householdFor(npc.id);if(!h)return [];
 const i=h.members.indexOf(npc);
 const relations=h.members.filter(n=>n.id!==npc.id).map(n=>({npc:n,kind:Math.floor(h.members.indexOf(n)/2)===Math.floor(i/2)?"Брат / сестра":"Двоюродный родственник"}));
 const friend=friendFor(npc.id);if(friend)relations.push({npc:friend,kind:"Друг"});
 return relations;
}
// Household gatherings are limited to free hours; travelling residents keep their travel schedule.
export function socialEvent(npc,hour){
 const h=householdFor(npc.id);if(!h||npc.travel||npc.migration)return null;
 if(hour===19||hour===20)return {kind:"family",label:"Время с семьёй",anchor:h.members[0].id};
 const f=friendFor(npc.id);
 if(hour===21&&f&&!f.travel&&!f.migration)return {kind:"friend",label:"Встреча с другом",anchor:[npc.id,f.id].sort()[0]};
 return null;
}
export function householdPresence(place,present){
 const ids=new Set(present.map(n=>n.id));
 return householdsAt(place).map(h=>({household:h,present:h.members.filter(n=>ids.has(n.id)).length}));
}
// Extra household purchases only for the general market's basic provisions.
export function householdDemand(place,present,shop,item){
 if(shop!=="market"||!["bread","milk","cheese","potato"].includes(item))return 0;
 const occupied=householdPresence(place,present).filter(h=>h.present>0).length;
 return Math.ceil(occupied/3);
}
