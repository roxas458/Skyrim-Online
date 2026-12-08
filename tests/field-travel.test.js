import test from "node:test";
import assert from "node:assert/strict";
import {npcs,npcSchedule,roles} from "../public/npcs.js";
import {npcMotion,npcTravelPlan,npcFieldPlan,npcMapEntries,npcsPresent} from "../public/npc-movement.js";
import {fieldResidents,FIELD_EPOCH,FIELD_SPEED} from "../public/field-travel.js";
import {TRAVEL_CYCLE,TRAVEL_DAY,TRAVEL_SPEED,wildernessRoute} from "../public/npc-travel.js";
import {routeVia} from "../public/roads.js";
import {location,distance,validPoint} from "../public/world.js";
test("wilderness travellers use atlas anchors instead of roads, while merchants and seasonal migrants retain road paths",()=>{
 const travellers=npcs.filter(n=>n.travel),wild=travellers.filter(n=>n.travel.mode==="wilderness");
 assert.equal(wild.length,45);
 assert.ok(new Set(wild.map(n=>n.place)).size>=8);
 for(const n of [...travellers,...npcs.filter(n=>n.migration)]){
  const p=npcTravelPlan(n),middle=p.outbound.points.slice(1,-1);
  assert.deepEqual(middle,p.mode==="wilderness"?wildernessRoute(p.route,n.travel.index):routeVia(p.route));
  assert.ok(p.outbound.points.every(validPoint));assert.ok(p.homeAt<TRAVEL_CYCLE);
  const t=TRAVEL_CYCLE*10+p.depart+Math.floor(p.duration/2)-p.offset,a=npcMotion(n,t),b=npcMotion(n,t+1000);
  assert.ok(a.travelling&&a.trip.mode===p.mode);assert.ok(distance(a.position,b.position)<=TRAVEL_SPEED+.00001);
 }
 assert.ok(wild.filter(n=>!n.wildernessResident).some(n=>JSON.stringify(npcTravelPlan(n).outbound.points.slice(1,-1))!==JSON.stringify(routeVia(n.travel.route))));
});
test("local herbalists can leave their villages and cities, gather at an actual site, and return continuously",()=>{
 const plans=fieldResidents.flatMap(n=>[0,1,2,3].map(d=>({n,p:npcFieldPlan(n,FIELD_EPOCH+d*TRAVEL_DAY+12*60000)})).filter(x=>x.p));
 assert.ok(plans.length>0);
 assert.ok(new Set(plans.map(x=>x.n.place)).size>=3);
 for(const {n,p} of plans){
  assert.equal(n.role,"herbalist");assert.equal(npcSchedule(n,p.start).activity,roles[n.role].work);
  const a=npcMotion(n,p.start),g=npcMotion(n,p.arrive),r=npcMotion(n,p.depart),home=npcMotion(n,p.end);
  assert.equal(a.fieldTrip.phase,"outbound");assert.equal(g.fieldTrip.phase,"collect");assert.equal(r.fieldTrip.phase,"return");
  assert.ok(g.travelling&&g.visible&&!g.available&&g.place===null);
  assert.ok(distance(g.position,location(p.target))<1e-8);
  assert.ok(distance(g.position,location(n.place))>1);
  assert.ok(!home.fieldTrip&&home.place===n.place);
  for(const t of [p.start,p.arrive,p.depart,p.end]){
   assert.ok(distance(npcMotion(n,t-1).position,npcMotion(n,t).position)<.001);
   assert.ok(validPoint(npcMotion(n,t).position));
  }
  assert.ok(distance(npcMotion(n,p.start).position,npcMotion(n,p.start+1000).position)<=FIELD_SPEED+.00001);
  assert.ok(!npcsPresent(n.place,p.arrive).some(x=>x.id===n.id));
  const pin=npcMapEntries(p.arrive,8,q=>distance(q,g.position)<.2).find(e=>e.id===n.id);
  assert.ok(pin?.fieldTrip);assert.deepEqual(pin.position,g.position);
  assert.deepEqual(g,npcMotion(n,p.arrive));
 }
});
test("field excursions preserve population identities and are not activated in historical worlds",()=>{
 assert.ok(fieldResidents.every(n=>npcs.includes(n)));
 assert.ok(fieldResidents.every(n=>!npcFieldPlan(n,FIELD_EPOCH-1)));
 const t=FIELD_EPOCH+12*60000,entries=npcMapEntries(t,1),clusters=entries.filter(e=>e.kind==="cluster"),travel=entries.filter(e=>e.travelling);
 assert.equal(clusters.reduce((s,e)=>s+e.total,0)+travel.length,npcs.length);
 assert.equal(new Set(entries.map(e=>e.id)).size,entries.length);
});
