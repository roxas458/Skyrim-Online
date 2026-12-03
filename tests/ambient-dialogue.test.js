import test from "node:test";import assert from "node:assert/strict";
import {ambientExchange} from "../public/ambient-dialogue.js";
import {npcById} from "../public/npcs.js";
import {nearbyResidents,ringGeometry,TALK_RADIUS,HEAR_RADIUS} from "../public/proximity.js";
import {npcMotion} from "../public/npc-movement.js";
import {createHero} from "../src/game.js";
import {mapAspect,distance} from "../public/world.js";
test("ambient dialogue has real nearby speakers, stable text and cooldown exclusion",()=>{
 const h=createHero("Путник",0),n=npcById("whiterun-merchant"),t=720000;h.position={...npcMotion(n,t).position};
 const nearby=nearbyResidents(h,t),lines=ambientExchange(nearby,h,t);
 assert.ok(lines.length>=1&&lines.length<=2);assert.deepEqual(lines,ambientExchange(nearby,h,t));
 for(const l of lines){assert.ok(nearby.some(e=>e.npc.id===l.npc));assert.ok(l.name&&l.text);}
 if(lines.length===2)assert.ok(distance(npcMotion(npcById(lines[0].npc),t).position,npcMotion(npcById(lines[1].npc),t).position)<=.28);
 assert.deepEqual(ambientExchange(nearby,h,t,new Set(nearby.map(e=>e.npc.id))),[]);
 assert.deepEqual(ambientExchange([],h,t),[]);
});
test("world-space radius rings have correct aspect and hearing exceeds talking",()=>{
 const r=ringGeometry(TALK_RADIUS);assert.equal(r.height,2*TALK_RADIUS);assert.equal(r.width*mapAspect,r.height);assert.ok(ringGeometry(HEAR_RADIUS).width>r.width);
});
