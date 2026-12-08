import test from "node:test";
import assert from "node:assert/strict";
import {npcSocialPlans,npcSocialConnections,npcMotion,baseNpcMotion,NPC_WALK_SPEED} from "../public/npc-movement.js";
import {SOCIAL_EPOCH,SOCIAL_HOURS,SOCIAL_HOUR} from "../public/social-ai.js";
import {npcs,npcById,npcSchedule,roles} from "../public/npcs.js";
import {scheduledConversations,speakersNear} from "../public/dynamic-conversations.js";
import {distance,validPoint} from "../public/world.js";
import {householdFor,friendFor} from "../public/households.js";
import {socialConnectionsMarkup} from "../public/ui/npc-life-view.js";
import {dialogueView} from "../public/dialogue.js";
import {createHero} from "../src/game.js";
const DAY=24*SOCIAL_HOUR,places=[...new Set(npcs.map(n=>n.place))],samples=[];
for(let d=0;d<3;d++)for(const place of places)for(const h of SOCIAL_HOURS){
 const t=SOCIAL_EPOCH+d*DAY+h*SOCIAL_HOUR;
 for(const p of npcSocialPlans(place,t))samples.push(p);
}
test("social planning produces disjoint local pairs of free residents without disrupting old relationships",()=>{
 assert.ok(samples.length>0);
 const perHour=new Map();
 for(const p of samples){
  const key=p.place+":"+p.start,used=perHour.get(key)||new Set();
  for(const m of p.members){
   assert.ok(!used.has(m.id));used.add(m.id);const n=npcById(m.id);
   assert.ok(!n.travel&&!n.migration);assert.equal(n.place,p.place);
   assert.notEqual(npcSchedule(n,p.start).activity,roles[n.role].work);
   assert.ok(validPoint(m.from)&&validPoint(m.to));
   assert.ok(!baseNpcMotion(n,p.start).interior);
  }
  assert.ok(used.size<=4);perHour.set(key,used);
  const [a,b]=p.members.map(m=>npcById(m.id));
  assert.ok(!householdFor(a.id)||householdFor(a.id)!==householdFor(b.id));
  assert.notEqual(friendFor(a.id)?.id,b.id);
  assert.deepEqual(npcSocialPlans(p.place,p.start),npcSocialPlans(p.place,p.talk));
 }
});
test("participants approach, complete the same shared dialogue and return continuously within walking speed",()=>{
 for(const p of samples.slice(0,100)){
  const [a,b]=p.members.map(m=>npcById(m.id));
  assert.ok(speakersNear(npcMotion(a,p.talk),npcMotion(b,p.talk)));
  const c=scheduledConversations(p.place,p.talk).find(c=>c.speakers.includes(a.id)&&c.speakers.includes(b.id));assert.ok(c);
  assert.equal(c.end,p.end);
  for(const n of [a,b]){
   assert.equal(npcMotion(n,p.start+1).socialMeeting.phase,"approach");
   assert.equal(npcMotion(n,p.talk).socialMeeting.phase,"talk");
   assert.equal(npcMotion(n,p.end).socialMeeting.phase,"return");
   assert.equal(npcMotion(n,p.finish).socialMeeting,undefined);
   for(const t of [p.start,p.talk,p.end,p.finish]){
    assert.ok(distance(npcMotion(n,t-1).position,npcMotion(n,t).position)<.001);
   }
   for(const t of [p.start,p.start+4000,p.end,p.end+4000]){
    assert.ok(distance(npcMotion(n,t).position,npcMotion(n,t+1000).position)<=NPC_WALK_SPEED+.00001);
   }
   assert.deepEqual(npcMotion(n,p.talk),npcMotion(n,p.talk));
  }
 }
});
test("completed meetings create reciprocal bounded social history, exposed by the profile and dialogue",()=>{
 const p=samples[0],a=npcById(p.members[0].id),b=npcById(p.members[1].id);
 const before=npcSocialConnections(a,p.end-1).find(r=>r.id===b.id)?.meetings||0;
 const r=npcSocialConnections(a,p.end).find(r=>r.id===b.id),reverse=npcSocialConnections(b,p.end).find(r=>r.id===a.id);
 assert.equal(r.meetings,before+1);assert.equal(r.meetings,reverse.meetings);assert.equal(r.score,reverse.score);assert.equal(r.last,p.end);
 assert.ok(socialConnectionsMarkup(a,npcMotion(a,p.end),p.end,String).includes(b.name));
 const h=createHero("Путник",0);h.npcMemory[a.id]={dialogue:{node:"acquaintances"},meetings:1,trust:1};
 assert.ok(dialogueView(h,a,p.end).line.includes(b.name));
 assert.deepEqual(npcSocialConnections(a,SOCIAL_EPOCH-1),[]);
});
