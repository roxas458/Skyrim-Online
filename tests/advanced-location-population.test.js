import test from "node:test";
import assert from "node:assert/strict";
import {atlasResidentProfiles,atlasExtraRoles} from "../public/data/npcs/atlas-residents.js";
import {npcs,npcsAt,npcById,npcTask,npcReply,memoryFor} from "../public/npcs.js";
import {lifeProfile} from "../public/npc-life.js";
import {householdFor} from "../public/households.js";
import {npcMotion} from "../public/npc-movement.js";
import {dialogueView} from "../public/dialogue.js";
import {goods,validPoint} from "../public/world.js";
import {createHero,act} from "../src/game.js";
const t=Date.UTC(2026,11,7)+12*60000+59000;
test("36 authored identities are unique, have coherent race, role, goals and catalog-backed individual requests",()=>{
 const profiles=Object.entries(atlasResidentProfiles);
 assert.equal(profiles.length,36);assert.equal(npcs.length,579);
 assert.equal(new Set(profiles.map(([,p])=>p.name)).size,36);
 for(const [id,p] of profiles){
  const n=npcById(id),task=npcTask(n);
  assert.equal(n.name,p.name);assert.equal(n.race,p.race);assert.equal(n.sex,p.sex);assert.equal(n.role,p.role);
  assert.equal(npcsAt(n.place).length,8);assert.equal(atlasExtraRoles(n.place).length,4);
  assert.equal(householdFor(n.id).members.length,4);assert.ok(householdFor(n.id).members.every(m=>m.race===n.race));
  assert.equal(lifeProfile(n).goal,p.goal);assert.equal(npcReply(n,memoryFor(null,n.id),"work"),p.task.request);
  assert.equal(task.title,p.task.title);assert.equal(task.quantity,p.task.quantity);assert.ok(goods.some(g=>g.id===task.item));
  assert.ok(validPoint(npcMotion(n,t).position));
  const hero=createHero("Путник",0);hero.npcMemory[id]={dialogue:{node:"profession"},trust:0,meetings:0};
  assert.ok(dialogueView(hero,n,t).line);
 }
});
test("authored requests require a real encounter, correct materials and are saved and rewarded once",()=>{
 let h=createHero("Путник",0);const n=npcById("merryfair-farm-local-5"),task=npcTask(n),m=npcMotion(n,t);
 assert.throws(()=>act(h,{type:"npc-accept",npc:n.id},t));
 h.position={...m.position};if(m.interior)h.interior={building:m.interior.building,position:{...m.interior.position},move:null};
 act(h,{type:"npc-talk",npc:n.id,topic:"greeting"},t);act(h,{type:"npc-accept",npc:n.id},t);
 assert.throws(()=>act(h,{type:"npc-deliver",npc:n.id},t));
 h.inventory[task.item]=task.quantity;h=JSON.parse(JSON.stringify(h));
 const before=h.gold;act(h,{type:"npc-deliver",npc:n.id},t);assert.equal(h.gold,before+task.gold);
 assert.equal(memoryFor(h,n.id).task,"done");assert.throws(()=>act(h,{type:"npc-deliver",npc:n.id},t));
});
