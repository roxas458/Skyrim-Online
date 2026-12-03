import test from "node:test";
import assert from "node:assert/strict";
import {npcs,npcById,memoryFor,npcTask} from "../public/npcs.js";
import {npcMotion,npcTravelPlan,npcMapEntries,npcsPresent} from "../public/npc-movement.js";
import {TRAVEL_CYCLE,TRAVEL_SPEED,TRAVEL_DAY} from "../public/npc-travel.js";
import {location,distance,validPoint,pointOf} from "../public/world.js";
import {settlementSummary} from "../public/economy.js";
import {act,createHero} from "../src/game.js";
const travelers=npcs.filter(n=>n.travel),n=npcById("riverwood-traveller");
const absolute=(p,phase)=>TRAVEL_CYCLE*10+phase-p.offset;
test("18 unique itinerant residents have valid round trips and guest stays",()=>{
 assert.equal(travelers.length,18);
 for(const n of travelers){
  const p=npcTravelPlan(n);
  assert.equal(p.route[0],n.place);assert.notEqual(p.from,p.to);
  for(const id of p.route)assert.ok(location(id));
  assert.ok(p.homeAt<TRAVEL_CYCLE);assert.equal(p.returnAt-p.arrive,TRAVEL_DAY);
  assert.ok(distance(p.home,location(p.from))<.75);assert.ok(distance(p.guest,location(p.to))<.75);
 }
});
test("route motion is continuous, bounded and synchronized across the four-day cycle",()=>{
 for(const n of travelers){
  const p=npcTravelPlan(n);
  for(const phase of [0,p.depart,p.arrive,p.returnAt,p.homeAt,TRAVEL_CYCLE]){
   const t=absolute(p,phase),a=npcMotion(n,t-1),b=npcMotion(n,t);
   assert.ok(distance(a.position,b.position)<.001);assert.ok(validPoint(b.position));
  }
  for(const phase of [p.depart+1000,p.depart+p.duration/2,p.returnAt+1000]){
   const t=absolute(p,Math.floor(phase)),a=npcMotion(n,t),b=npcMotion(n,t+1000);
   assert.ok(distance(a.position,b.position)<=TRAVEL_SPEED+.00001);
   assert.deepEqual(a,npcMotion(n,t+TRAVEL_CYCLE));
   assert.equal(a.travelling,true);assert.equal(a.place,null);
  }
 }
});
test("visitors stay at destination for one day, sleep and return home",()=>{
 const p=npcTravelPlan(n);
 const start=absolute(p,p.arrive),end=absolute(p,p.returnAt);
 const visits=[];for(let t=start;t<end;t+=60000)visits.push(npcMotion(n,t));
 assert.ok(visits.every(m=>m.guest&&m.place===p.to));
 assert.ok(visits.some(m=>!m.visible&&!m.available));assert.ok(visits.some(m=>m.available));
 assert.equal(npcMotion(n,absolute(p,p.homeAt)).place,p.from);
});
test("all NPCs are counted once, visiting residents and road markers follow actual position",()=>{
 for(const phase of [0,400000,1000000,2000000,5000000]){
  const entries=npcMapEntries(phase,1),groups=entries.filter(e=>e.kind==="cluster"),road=entries.filter(e=>e.travelling);
  assert.equal(groups.length,54);assert.equal(groups.reduce((sum,g)=>sum+g.total,0)+road.length,npcs.length);
  assert.equal(new Set(entries.map(e=>e.id)).size,entries.length);
 }
 const p=npcTravelPlan(n),t=absolute(p,p.arrive+1000);
 assert.ok(npcsPresent(p.to,t).includes(n));assert.ok(!npcsPresent(p.from,t).includes(n));
 assert.ok(settlementSummary(p.to,t).guests>0);assert.ok(settlementSummary(p.from,t).away>0);
});
test("server allows conversation and task delivery at the guest settlement only",()=>{
 const p=npcTravelPlan(n),h=createHero("Путник",0),task=npcTask(n);
 let t=absolute(p,p.arrive);while(!npcMotion(n,t).available)t+=60000;
 assert.ok(t<absolute(p,p.returnAt));
 h.position=pointOf(location(p.from));assert.throws(()=>act(h,{type:"npc-talk",npc:n.id,topic:"greeting"},t),/другом/);
 h.position=pointOf(npcMotion(n,t).position);act(h,{type:"npc-talk",npc:n.id,topic:"greeting"},t);
 act(h,{type:"npc-accept",npc:n.id},t);h.inventory[task.item]=task.quantity;
 act(h,{type:"npc-deliver",npc:n.id},t);assert.equal(memoryFor(h,n.id).task,"done");
 assert.throws(()=>act(h,{type:"npc-talk",npc:n.id,topic:"greeting"},absolute(p,p.returnAt+1000)),/дороге/);
});
