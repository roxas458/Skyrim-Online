// Deterministic local social encounters. Pure, shared by browser and server;
// baseMotion must be the non-social movement function to avoid recursion.
import {npcsAt,npcSchedule,roles,npcById} from "./npcs.js";
import {distance,nearbyLocation} from "./world.js";
import {householdFor,friendFor} from "./households.js";
import {lifeProfile,LIVING_WORLD_EPOCH} from "./npc-life.js";
import {nameHash} from "./data/tamriel-names.js";
export const SOCIAL_EPOCH=LIVING_WORLD_EPOCH;
export const SOCIAL_HOURS=Object.freeze([6,16,17,18]);
export const SOCIAL_APPROACH=20000,SOCIAL_TALK=30000,SOCIAL_DEPART=54000,SOCIAL_HOUR=60000;
const DAY=24*SOCIAL_HOUR,MAX_PAIRS=2,WINDOW=14;
const lerp=(a,b,f)=>({x:a.x+(b.x-a.x)*f,y:a.y+(b.y-a.y)*f});
const sameFamily=(a,b)=>{const h=householdFor(a.id);return !!h&&h===householdFor(b.id);};
const eligible=(n,m,t)=>!n.travel&&!n.migration&&m.available&&m.visible&&!m.interior&&!m.moving&&!m.social&&!m.travelling&&npcSchedule(n,t).activity!==roles[n.role].work;
const cache=new Map();
export function socialPlans(place,now,baseMotion){
 if(!place||now<SOCIAL_EPOCH||!Number.isFinite(now))return [];
 const start=Math.floor(now/SOCIAL_HOUR)*SOCIAL_HOUR,hour=Math.floor(start/SOCIAL_HOUR)%24;
 if(!SOCIAL_HOURS.includes(hour))return [];
 const key=place+":"+start;if(cache.has(key))return cache.get(key);
 const t=start+SOCIAL_APPROACH;
 const entries=npcsAt(place).filter(n=>!n.travel&&!n.migration&&npcSchedule(n,t).activity==="Свободное время").map(n=>({n,m:baseMotion(n,t)})).filter(({n,m})=>{
  if(!eligible(n,m,t))return false;
  const end=baseMotion(n,start+SOCIAL_HOUR-1);
  return eligible(n,end,start+SOCIAL_HOUR-1)&&distance(m.position,end.position)<1e-8;
 }).sort((a,b)=>a.n.id.localeCompare(b.n.id));
 const pairs=[];
 for(let i=0;i<entries.length;i++)for(let j=i+1;j<entries.length;j++){
  const a=entries[i],b=entries[j],d=distance(a.m.position,b.m.position);
  // New acquaintances; relatives and established authored friends retain their original routines.
  if(d<.055||d>.30||sameFamily(a.n,b.n)||friendFor(a.n.id)?.id===b.n.id)continue;
  const fromA=a.m.position,fromB=b.m.position,targetA=lerp(fromA,fromB,.43),targetB=lerp(fromA,fromB,.57);
  if(nearbyLocation(targetA)?.id!==place||nearbyLocation(targetB)?.id!==place)continue;
  const interests=lifeProfile(a.n).interests.filter(x=>lifeProfile(b.n).interests.includes(x));
  const score=nameHash(a.n.id+":"+b.n.id+":"+start)%100+interests.length*18+(a.n.role===b.n.role?12:0);
  pairs.push({a,b,score,interests,targetA,targetB});
 }
 pairs.sort((a,b)=>b.score-a.score||a.a.n.id.localeCompare(b.a.n.id)||a.b.n.id.localeCompare(b.b.n.id));
 const used=new Set(),out=[];
 for(const p of pairs){
  const {a,b,targetA,targetB,interests}=p;if(used.has(a.n.id)||used.has(b.n.id))continue;
  used.add(a.n.id);used.add(b.n.id);
  const plan=Object.freeze({id:place+":"+start+":"+a.n.id+":"+b.n.id,place,start:start+SOCIAL_APPROACH,talk:start+SOCIAL_TALK,end:start+SOCIAL_DEPART,finish:start+SOCIAL_HOUR,interests:Object.freeze(interests),members:Object.freeze([Object.freeze({id:a.n.id,from:Object.freeze({...a.m.position}),to:Object.freeze(targetA)}),Object.freeze({id:b.n.id,from:Object.freeze({...b.m.position}),to:Object.freeze(targetB)})])});
  out.push(plan);if(out.length>=MAX_PAIRS)break;
 }
 const result=Object.freeze(out);cache.set(key,result);
 if(cache.size>512)cache.delete(cache.keys().next().value);
 return result;
}
export function socialMotion(n,base,now,baseMotion){
 if(now<SOCIAL_EPOCH||n.travel||n.migration||base.interior||base.social||base.travelling||!base.available||base.moving)return base;
 if(now%SOCIAL_HOUR<SOCIAL_APPROACH||npcSchedule(n,now).activity!=="Свободное время")return base;
 const plan=socialPlans(n.place,now,baseMotion).find(p=>p.members.some(m=>m.id===n.id));
 if(!plan||now<plan.start||now>=plan.finish)return base;
 const member=plan.members.find(m=>m.id===n.id),partner=plan.members.find(m=>m.id!==n.id),other=npcById(partner.id);
 const phase=now<plan.talk?"approach":now<plan.end?"talk":"return",moving=phase!=="talk";
 const position=phase==="approach"?lerp(member.from,member.to,(now-plan.start)/(plan.talk-plan.start)):phase==="return"?lerp(member.to,member.from,(now-plan.end)/(plan.finish-plan.end)):{...member.to};
 const {routine,behavior,...rest}=base;
 return {...rest,position,moving,destination:{...(phase==="return"?member.from:member.to)},remainingMs:phase==="approach"?plan.talk-now:phase==="return"?plan.finish-now:0,activity:phase==="approach"?"Идёт поговорить с "+other.name:phase==="talk"?"Беседует · "+other.name:"Возвращается к своим делам",location:"Окрестности поселения",...(phase==="talk"?{social:"acquaintance",socialAnchor:plan.id}:{}),socialMeeting:{id:plan.id,partner:partner.id,phase,start:plan.talk,end:plan.end}};
}
// Bounded reconstructed history: a meeting counts only after all four scheduled turns.
// No dependency on whether a client was present, no save mutation.
export function socialConnections(n,now,baseMotion){
 if(now<SOCIAL_EPOCH||n.travel||n.migration)return [];
 const day=Math.floor(now/DAY),first=Math.max(Math.floor(SOCIAL_EPOCH/DAY),day-WINDOW+1),contacts=new Map();
 for(let d=first;d<=day;d++)for(const h of SOCIAL_HOURS){
  const t=d*DAY+h*SOCIAL_HOUR;if(t+SOCIAL_DEPART>now)continue;
  for(const p of socialPlans(n.place,t,baseMotion)){
   if(!p.members.some(m=>m.id===n.id))continue;
   const id=p.members.find(m=>m.id!==n.id).id,old=contacts.get(id)||{id,meetings:0,last:0};
   old.meetings++;old.last=Math.max(old.last,p.end);contacts.set(id,old);
  }
 }
 return [...contacts.values()].map(c=>({...c,npc:npcById(c.id),score:Math.min(100,c.meetings*12),label:c.meetings>=5?"Друг":c.meetings>=2?"Знакомый":"Новый знакомый"})).sort((a,b)=>b.meetings-a.meetings||b.last-a.last||a.id.localeCompare(b.id));
}
