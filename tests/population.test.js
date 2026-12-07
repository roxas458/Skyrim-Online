import test from "node:test";import assert from "node:assert/strict";
import {npcs,npcsAt,npcById,npcTask,memoryFor,roles} from "../public/npcs.js";
import {npcMotion,npcTravelPlan,npcsPresent,npcMapEntries} from "../public/npc-movement.js";
import {TRAVEL_CYCLE,TRAVEL_DAY} from "../public/npc-travel.js";
import {location,pointOf,distance,validPoint,cities,goods} from "../public/world.js";
import {professionDialogue,professions} from "../public/data/npcs/population.js";
import {dialogueView} from "../public/dialogue.js";
import {settlementSummary} from "../public/economy.js";
import {createHero,act} from "../src/game.js";
test("468 stable generated residents and 36 seasonal workers preserve the original roster",()=>{
 const added=npcs.filter(n=>n.generated),migrants=added.filter(n=>n.migration);
 assert.equal(added.length,468);assert.equal(npcs.length,579);assert.equal(migrants.length,36);assert.equal(npcs.filter(n=>n.travel).length,18);
 assert.equal(new Set(npcs.map(n=>n.id)).size,npcs.length);assert.equal(new Set(added.map(n=>n.name)).size,added.length);
 for(const n of added){assert.ok(location(n.place));assert.ok(roles[n.role]);assert.ok(dialogueView(createHero("Путник",0),n).line);assert.ok(npcTask(n));}
 for(const role of Object.keys(professions))assert.ok(professionDialogue[role]);
 for(const c of cities)assert.equal(npcsAt(c.id).filter(n=>n.generated).length,20);
});
test("migration moves continuously and retains the same identity and three-day working stay",()=>{
 for(const n of npcs.filter(n=>n.migration)){
  const p=npcTravelPlan(n),at=t=>10*TRAVEL_CYCLE+t-p.offset;
  assert.equal(p.returnAt-p.arrive,3*TRAVEL_DAY);
  for(const phase of [p.depart,p.arrive,p.returnAt,p.homeAt]){const a=npcMotion(n,at(phase)-1),b=npcMotion(n,at(phase));assert.ok(validPoint(b.position));assert.ok(distance(a.position,b.position)<.001);}
  const t=at(p.arrive+1000);assert.ok(npcsPresent(p.to,t).includes(n));assert.ok(!npcsPresent(p.from,t).includes(n));assert.ok(settlementSummary(p.to,t).migrants>0);
  assert.deepEqual(npcMotion(n,t),npcMotion(n,t+TRAVEL_CYCLE));
 }
});
test("population conservation and economy demographics across the cycle",()=>{
 for(let day=0;day<7;day++){const t=day*TRAVEL_DAY+720000,entries=npcMapEntries(t,1),groups=entries.filter(e=>e.kind==="cluster"),road=entries.filter(e=>e.travelling);assert.equal(groups.length,63);assert.equal(groups.reduce((sum,g)=>sum+g.total,0)+road.length,npcs.length);for(const g of groups){const s=settlementSummary(g.place,t);assert.equal(Object.values(s.professions).reduce((a,b)=>a+b,0),s.total);}}
});
test("seasonal worker dialogue and memory follow actual settlement",()=>{
 const n=npcs.find(n=>n.migration&&n.place==="riverwood"),p=npcTravelPlan(n),h=createHero("Путник",0);let t=10*TRAVEL_CYCLE+p.arrive-p.offset;
 while(!npcMotion(n,t).available)t+=60000;
 h.position=pointOf(location(p.from));assert.throws(()=>act(h,{type:"npc-talk",npc:n.id,topic:"greeting"},t),/другом/);
 h.position=pointOf(npcMotion(n,t).position);act(h,{type:"npc-talk",npc:n.id,topic:"greeting"},t);assert.equal(memoryFor(h,n.id).trust,1);
});
