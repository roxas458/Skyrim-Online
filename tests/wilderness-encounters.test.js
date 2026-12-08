import test from "node:test";
import assert from "node:assert/strict";
import {npcs,npcById} from "../public/npcs.js";
import {npcMotion,npcTravelPlan,npcMapEntries} from "../public/npc-movement.js";
import {TRAVEL_CYCLE,TRAVEL_SPEED,CAMP_DURATION} from "../public/npc-travel.js";
import {distance,validPoint} from "../public/world.js";
import {activeCamps,wildernessDiscoveries,campConversation,audibleWildernessConversation,WILDERNESS_WINDOW} from "../public/wilderness-encounters.js";
import {roadEncounters,worldEncounters,encounterById,encounterRecord,nearbyRoadEncounters} from "../public/road-encounters.js";
import {encounterDirectory,encounterMarkup} from "../public/ui/road-encounter-view.js";
import {createHero,act} from "../src/game.js";
const residents=npcs.filter(n=>n.wildernessResident),pairs=new Map();
for(const n of residents){const p=npcTravelPlan(n),members=pairs.get(p.camp.group)||[];members.push({n,p});pairs.set(p.camp.group,members);}
const at=(p,phase)=>TRAVEL_CYCLE*10+phase-p.offset;
const btn=(n,k)=>n+":"+k;
test("18 actual pairs synchronize two-hour camp stops, then resume continuous paths",()=>{
 assert.equal(pairs.size,18);
 for(const members of pairs.values()){
  assert.equal(members.length,2);
  const [{n:a,p},{n:b,p:q}]=members,t=at(p,p.camp.start);
  assert.equal(t,at(q,q.camp.start));assert.ok(validPoint(p.camp.position)&&validPoint(q.camp.position));
  assert.ok(distance(p.camp.position,q.camp.position)<=.28);
  assert.ok(p.camp.end-p.camp.start===CAMP_DURATION);
  const event=activeCamps(t).find(e=>e.participants.includes(a.id));assert.ok(event);
  assert.deepEqual(event.participants,[a.id,b.id].sort());assert.equal(event.end,t+CAMP_DURATION);
  for(const {n,p:r} of members){
   for(const time of [t,t+CAMP_DURATION-1]){const m=npcMotion(n,time);assert.ok(m.camp&&!m.moving&&m.travelling&&m.visible);assert.ok(distance(m.position,r.camp.position)<1e-8);}
   for(const time of [t,t+CAMP_DURATION])assert.ok(distance(npcMotion(n,time-1).position,npcMotion(n,time).position)<.001);
   assert.ok(npcMotion(n,t+CAMP_DURATION).moving);assert.ok(!npcMotion(n,t+CAMP_DURATION).camp);
   assert.ok(distance(npcMotion(n,t+CAMP_DURATION).position,npcMotion(n,t+CAMP_DURATION+1000).position)<=TRAVEL_SPEED+.00001);
   assert.ok(npcMapEntries(t,1).some(e=>e.id===n.id&&e.camp));
  }
  assert.equal(encounterById(event.id,t+CAMP_DURATION),null);
 }
});
test("camp dialogue uses actual participants, shared turns, range and expiry",()=>{
 const [{p}]=[...pairs.values()][0],t=at(p,p.camp.start),e=activeCamps(t).find(e=>e.participants.some(id=>npcTravelPlan(npcById(id)).camp.group===p.camp.group));
 const h=createHero("Путник",0);h.position={...e.position};
 const lines=campConversation(e,t).conversation.lines;
 assert.deepEqual(lines.map(l=>l.npc),[e.participants[0],e.participants[1],e.participants[0],e.participants[1]]);
 const heard=audibleWildernessConversation(h,t+13000);assert.equal(heard.index,2);assert.equal(heard.line.text,lines[2].text);
 assert.deepEqual(heard,audibleWildernessConversation(h,t+13000));assert.ok(nearbyRoadEncounters(h,t).some(x=>x.id===e.id));
 h.interior={building:"whiterun-inn",position:{x:50,y:85},move:null};assert.equal(audibleWildernessConversation(h,t),null);
 assert.equal(campConversation(e,e.end),null);
});
test("regional discoveries coexist with road encounters and enforce one-time proximity rewards",()=>{
 const t=Date.UTC(2026,11,8),events=wildernessDiscoveries(t),h=createHero("Путник",0);
 assert.equal(roadEncounters(t).length,18);assert.ok(events.length>=8&&events.length<=9);
 assert.equal(new Set(events.map(e=>e.region)).size,events.length);assert.equal(new Set(worldEncounters(t).map(e=>e.id)).size,worldEncounters(t).length);
 assert.deepEqual(events,wildernessDiscoveries(t));assert.ok(events.every(e=>validPoint(e.position)&&!e.shared&&e.site));
 const e=events.find(e=>distance(h.position,e.position)>2);assert.ok(e);
 assert.throws(()=>act(h,{type:"road-encounter",encounter:e.id},t));
 h.position={...e.position};const xp=h.xp;assert.ok(encounterDirectory(h,[],t,String,btn).includes(e.title));assert.ok(encounterMarkup(h,e,[],t,String,btn).includes("road-event-act:"+e.id));
 act(h,{type:"road-encounter",encounter:e.id},t);assert.equal(h.xp,xp+e.xp);assert.equal(encounterRecord(h,e.id).status,"done");
 assert.throws(()=>act(h,{type:"road-encounter",encounter:e.id},t));assert.equal(encounterById(e.id,t+WILDERNESS_WINDOW),null);
});
