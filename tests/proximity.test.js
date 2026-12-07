import test from "node:test";import assert from "node:assert/strict";
import {createHero,act,arrive} from "../src/game.js";
import {npcById,memoryFor} from "../public/npcs.js";
import {npcMotion} from "../public/npc-movement.js";
import {interactionState,approachPoint,nearbyResidents,TALK_RADIUS,HEAR_RADIUS} from "../public/proximity.js";
import {distance,pointOf,location,currentLocation} from "../public/world.js";
const t=720000,n=npcById("whiterun-merchant");
test("same settlement is not sufficient: approach is a real journey and dialogue requires proximity",()=>{
 const h=createHero("Путник",0),before=pointOf(h.position);
 assert.ok(distance(before,npcMotion(n,t).position)>TALK_RADIUS);
 assert.throws(()=>act(h,{type:"npc-talk",npc:n.id,topic:"greeting"},t),/Подойди ближе/);
 assert.ok(approachPoint(h,n,t));act(h,{type:"approach-npc",npc:n.id,point:before},t);
 assert.deepEqual(h.position,before);assert.ok(h.journey.end>t);
 assert.throws(()=>act(h,{type:"npc-talk",npc:n.id,topic:"greeting"},t+1));
 const end=h.journey.end,target=pointOf(h.journey.target);arrive(h,end);
 assert.deepEqual(h.position,target);assert.equal(currentLocation(h).id,"whiterun");assert.ok(interactionState(h,n,end).canTalk);
 act(h,{type:"npc-talk",npc:n.id,topic:"greeting"},end);assert.equal(memoryFor(h,n.id).trust,1);
 h.position=before;assert.throws(()=>act(h,{type:"npc-accept",npc:n.id},end),/Подойди ближе/);
});
test("free walking and stopping preserve exact local coordinates",()=>{
 const h=createHero("Путник",0),center=location("whiterun"),target={x:center.x+.3,y:center.y};
 act(h,{type:"walk",point:target},t);assert.deepEqual(h.journey.target,target);arrive(h,h.journey.end);assert.deepEqual(h.position,target);
 act(h,{type:"walk",point:{x:center.x-.3,y:center.y}},t+20000);act(h,{type:"stop"},t+22000);assert.notDeepEqual(h.position,pointOf(center));assert.equal(currentLocation(h).id,"whiterun");
});
test("hearing is wider than interaction and excludes unavailable and distant NPCs",()=>{
 const h=createHero("Путник",0);assert.ok(HEAR_RADIUS>TALK_RADIUS);
 assert.ok(nearbyResidents(h,t).some(e=>e.npc.id===n.id));assert.ok(nearbyResidents(h,t).every(e=>e.range<=HEAR_RADIUS&&e.motion.available));
 h.position=pointOf(location("riften"));assert.ok(!nearbyResidents(h,t).some(e=>e.npc.id===n.id));
});
