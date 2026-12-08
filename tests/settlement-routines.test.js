import test from "node:test";
import assert from "node:assert/strict";
import {communityPlaces} from "../public/community-economy.js";
import {npcs,npcById,npcSchedule,roles} from "../public/npcs.js";
import {npcMotion,npcsPresent,NPC_WALK_SPEED} from "../public/npc-movement.js";
import {gatheringPlan,SETTLEMENT_LIFE_EPOCH,settlementActivitySummary,publicConversation} from "../public/settlement-routines.js";
import {settlementSummary} from "../public/economy.js";
import {eventAt} from "../public/world-events.js";
import {socialEvent} from "../public/households.js";
import {buildingById,validInteriorPoint,interiorPath,entryPoint} from "../public/interiors.js";
import {scheduledConversations,speakersNear} from "../public/dynamic-conversations.js";
import {distance,validPoint} from "../public/world.js";
import {publicLifeMarkup} from "../public/ui/settlement-life-view.js";
const E=SETTLEMENT_LIFE_EPOCH,H=60000,D=24*H,btn=(n,k)=>n+":"+k;
test("shared public gatherings respect free time and existing households, with continuous paths and real attendance",()=>{
 const seen=new Set(),places=new Set(),samples=[];
 for(let day=0;day<5;day++)for(const place of communityPlaces)for(const h of [7,8,9,11,12,16,17,18,20,21]){
  const t=E+day*D+h*H,plan=gatheringPlan(place,t);
  if(!plan)continue;
  assert.deepEqual(plan,gatheringPlan(place,t+30000));assert.ok(plan.members.length>=2&&plan.members.length<=6);
  assert.equal(new Set(plan.members.map(m=>m.id)).size,plan.members.length);seen.add(plan.kind);places.add(place);
  if(plan.kind==="fair"||plan.kind==="festival")assert.ok(["fair","festival","harvest"].includes(eventAt(place,t).type));
  for(const entry of plan.members){
   const n=npcById(entry.id),s=npcSchedule(n,t),m=npcMotion(n,t+59000);
   assert.ok(s.available&&s.activity!==roles[n.role].work&&!n.travel&&!n.migration&&!n.guildMember&&!socialEvent(n,h));
   assert.ok(validPoint(m.position));assert.equal(m.civic?.id,plan.id);assert.ok(!m.moving);
   assert.ok(distance(npcMotion(n,t-1).position,npcMotion(n,t).position)<.001);
   assert.ok(distance(npcMotion(n,t).position,npcMotion(n,t+1000).position)<=NPC_WALK_SPEED+.00001);
   if(plan.building){const b=buildingById(plan.building);assert.equal(m.interior?.building,b.id);assert.deepEqual(m.position,b.door);assert.ok(validInteriorPoint(b,m.interior.position));assert.ok(interiorPath(b,entryPoint(),m.interior.position));}
   else{assert.equal(m.interior,undefined);assert.deepEqual(m.position,entry.target);}
  }
  if(samples.length<20)samples.push({place,t:t+59000,plan});
 }
 assert.ok(places.size>=18);for(const id of ["meal","fair","festival","market","morning","stories","music"])assert.ok(seen.has(id),id);
 for(const {place,t,plan} of samples){
  const entries=npcsPresent(place,t).map(npc=>({npc,motion:npcMotion(npc,t)})),life=settlementActivitySummary(entries,t);
  assert.deepEqual(settlementSummary(place,t).publicLife,life);
  const event=life.gatherings.find(g=>g.id===plan.id);assert.equal(event.count,plan.members.length);
  assert.equal(life.streets,entries.filter(({motion:m})=>m.visible&&!m.interior&&!m.travelling).length);
  assert.ok(publicLifeMarkup(life,String,btn).includes(event.participants[0].name));
 }
 assert.equal(gatheringPlan("whiterun",E-1),null);
});
test("public conversations use real nearby participants, with both local and visitor dialogue variants",()=>{
 let civic=false,visitor=false;
 for(let d=0;d<7&&(!civic||!visitor);d++)for(const h of [7,17,18,20,21])for(const place of communityPlaces.slice(0,18)){
  const t=E+d*D+h*H+30000,plan=gatheringPlan(place,t);if(!plan)continue;
  for(const c of scheduledConversations(place,t).filter(c=>["civic","visitor"].includes(c.relationship))){
   const [a,b]=c.speakers.map(npcById),ma=npcMotion(a,t),mb=npcMotion(b,t);
   assert.ok(speakersNear(ma,mb));assert.equal(c.lines.length,4);
   if(c.relationship==="civic"){assert.equal(ma.civic.id,mb.civic.id);civic=true;}
   else{assert.notEqual(ma.guest,mb.guest);assert.ok(c.room);visitor=true;}
  }
 }
 assert.ok(civic);assert.ok(visitor);
 assert.equal(publicConversation("meal",false,E).length,4);
 assert.equal(publicConversation("stories",true,E).length,4);
});
test("population stays stable and night street activity reflects sleeping schedules",()=>{
 assert.equal(npcs.length,644);
 const night=settlementSummary("whiterun",E+3*H+59000),day=settlementSummary("whiterun",E+12*H+59000);
 assert.equal(night.publicLife.phase,"Ночь");assert.equal(day.publicLife.phase,"День");assert.ok(night.publicLife.streets<day.publicLife.streets);
 assert.equal(night.publicLife.gatherings.length,0);
});
