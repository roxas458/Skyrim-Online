import test from "node:test";
import assert from "node:assert/strict";
import {createHero,act,arrive} from "../src/game.js";
import {npcs,npcsAt,npcById,npcSchedule,memoryFor,npcTask,worldDay,trustName} from "../public/npcs.js";
import {cities,location,pointOf,goods} from "../public/world.js";
import {sites} from "../public/locations.js";
import {npcMotion} from "../public/npc-movement.js";
import {npcDialog,npcJournal} from "../public/ui/npc-view.js";
const noon=12*60000,night=3*60000;
const id="whiterun-merchant",npc=npcById(id);
function talk(h,time=noon,topic="greeting"){if(!h.journey&&h.place==="whiterun"&&h.position.x===location("whiterun").x)h.position=pointOf(npcMotion(npc,noon).position);act(h,{type:"npc-talk",npc:id,topic},time);}
test("unique residents, valid settlements, tasks and synchronized schedules",()=>{
 assert.equal(new Set(npcs.map(n=>n.id)).size,npcs.length);
 for(const p of [...cities,...sites.filter(s=>s.type==="village")])assert.ok(npcsAt(p.id).length>=3);
 for(const n of npcs){assert.ok(location(n.place));const task=npcTask(n);if(task)assert.ok(goods.some(g=>g.id===task.item));assert.deepEqual(npcSchedule(n,noon),npcSchedule(n,noon+1440000));}
 assert.equal(npcSchedule(npc,noon).available,true);assert.equal(npcSchedule(npc,night).available,false);
});
test("daily trust cannot be farmed by repeated conversations; memory persists",()=>{
 const h=createHero("Путник",0);talk(h);talk(h,noon+1,"life");assert.equal(memoryFor(h,id).trust,1);assert.equal(memoryFor(h,id).meetings,1);assert.equal(memoryFor(h,id).lastTopic,"life");
 talk(h,noon+1440000);assert.equal(memoryFor(h,id).trust,2);assert.equal(memoryFor(JSON.parse(JSON.stringify(h)),id).meetings,2);
});
test("NPC task verifies presence, supplies and rewards once",()=>{
 const h=createHero("Путник",0),task=npcTask(npc);assert.throws(()=>act(h,{type:"npc-accept",npc:id},noon));talk(h);act(h,{type:"npc-accept",npc:id},noon);assert.throws(()=>act(h,{type:"npc-deliver",npc:id},noon));
 h.inventory[task.item]=task.quantity;const gold=h.gold;act(h,{type:"npc-deliver",npc:id},noon);assert.equal(h.gold,gold+task.gold);assert.equal(h.inventory[task.item],0);assert.equal(memoryFor(h,id).trust,6);assert.equal(trustName(6),"Союзник");assert.throws(()=>act(h,{type:"npc-deliver",npc:id},noon));assert.throws(()=>act(h,{type:"npc-accept",npc:id},noon));
});
test("sleep, wrong location, unknown topics and traveling are rejected",()=>{
 const h=createHero("Путник",0);assert.throws(()=>talk(h,night));assert.throws(()=>talk(h,noon,"constructor"));assert.throws(()=>act(h,{type:"npc-talk",npc:"constructor",topic:"greeting"},noon));
 act(h,{type:"travel",to:"riverwood"},noon);assert.throws(()=>talk(h,noon+1));arrive(h,h.journey.end);assert.throws(()=>talk(h,noon+1440000));
});
test("village interaction works without city privileges and old saves migrate",()=>{
 const h=createHero("Путник",0);delete h.npcMemory;h.position=pointOf(location("riverwood"));const n=npcsAt("riverwood")[0];h.position=pointOf(npcMotion(n,noon).position);act(h,{type:"npc-talk",npc:n.id,topic:"greeting"},noon);assert.equal(h.npcMemory[n.id].meetings,1);assert.throws(()=>act(h,{type:"buy",item:"bread"},noon));
});
test("NPC views render list, biography and journal",()=>{
 const h=createHero("Путник",0);talk(h);let html="";
 const ctx={hero:h,now:()=>noon,esc:String,btn:(label,key)=>label+":"+key,shell:(title,body)=>{html=title+body;},notify:()=>{throw Error("unexpected notification")}};
 npcDialog("npc-list",ctx);assert.ok(html.includes(npc.name));npcDialog("npc:"+id,ctx);assert.ok(html.includes("npc-accept:"+id));assert.ok(npcJournal(h,String,ctx.btn).includes(npc.name));
});
