import test from "node:test";
import assert from "node:assert/strict";
import {CREATURE_EPOCH,CREATURE_PERIOD,activeTime} from "../public/creature-ai.js";
import {wildlife,wildlifeMotion,wildlifeEntries,regionalPopulation,habitatById,nearbyWildlife,HABITAT_MARGIN} from "../public/wildlife.js";
import {routineClock,behaviourLabels} from "../public/wildlife-behaviour.js";
import {creatureAwareness} from "../public/creature-awareness.js";
import {npcMapEntries} from "../public/npc-movement.js";
import {WORLD_DAY,WORLD_HOUR,calendarAt,CALENDAR_EPOCH} from "../public/world-calendar.js";
import {distance,validPoint} from "../public/world.js";
import {creatureMarkup} from "../public/ui/wildlife-view.js";
import {createHero,act} from "../src/game.js";
const E=CREATURE_EPOCH,H=WORLD_HOUR,D=WORLD_DAY;
test("all wildlife has stable shared resource goals and bounded continuous motion",()=>{
 const identities=wildlife.map(w=>w.id);
 const seen=new Set();
 for(const t of [E,E+7*H,E+12*H,E+18*H,E+23*H,E+3*D+8*H,E+90*D,E+180*D]){
  const entries=wildlifeEntries(t);
  assert.deepEqual(entries.map(m=>m.id),identities);
  assert.deepEqual(entries,wildlifeEntries(t));
  assert.equal(regionalPopulation(t).reduce((a,r)=>a+r.total,0),wildlife.length);
  for(const m of entries){
   assert.ok(validPoint(m.position)&&validPoint(m.goal.position));assert.ok(behaviourLabels[m.activity]);
   const h=habitatById(m.habitat);
   assert.ok(distance(h,m.position)<=HABITAT_MARGIN+1e-8);
   if(m.category==="domestic"||m.category==="aquatic")assert.ok(distance(h,m.position)<1.6);
   seen.add(m.goal.id);
  }
  for(const w of wildlife.slice(0,100)){
   const a=wildlifeMotion(w,t),b=wildlifeMotion(w,t+1);
   assert.ok(distance(a.position,b.position)<.001);
   assert.deepEqual(a,entries.find(m=>m.id===w.id));
  }
 }
 for(const id of ["forage","water","shelter","pasture","shore","range","air"])assert.ok(seen.has(id),id);
 for(const cycle of ["day","night","twilight"])for(const t of [E+7*H,E+20*H,E+2*D+4*H]){
  const c=routineClock(cycle,t);if(c.active)assert.equal(activeTime(cycle,c.clock),t);
 }
});
test("herds and packs share targets and freeze during rest; seasonal grounds change without new identities",()=>{
 for(const id of ["habitat-1","habitat-4","habitat-19"]){
  const pack=wildlife.filter(w=>w.habitat===id&&w.species==="wolf");
  for(const t of [E+7*H,E+12*H,E+20*H,E+180*D]){
   const m=pack.map(w=>wildlifeMotion(w,t));
   assert.ok(m.every(a=>a.group===id+":wolf"&&a.companions===2&&a.goal.id===m[0].goal.id));
   for(const a of m)for(const b of m)assert.ok(distance(a.position,b.position)<1);
  }
 }
 const mammoth=wildlife.find(w=>w.species==="mammoth"),t=E+2*D;
 assert.deepEqual(wildlifeMotion(mammoth,t+20*H).position,wildlifeMotion(mammoth,t+23*H).position);
 assert.equal(wildlifeMotion(mammoth,t+20*H).activity,"rest");
 const winter=wildlifeMotion(mammoth,(CALENDAR_EPOCH+15)*D+12*H),summer=wildlifeMotion(mammoth,(CALENDAR_EPOCH+180)*D+12*H);
 // The first winter of the new system begins after the historical epoch.
 const nextWinter=wildlifeMotion(mammoth,(CALENDAR_EPOCH+375)*D+12*H);
 assert.equal(summer.migration.season,"summer");assert.equal(nextWinter.migration.season,"winter");
 assert.ok(nextWinter.migration.shift>summer.migration.shift);
 for(const d of [90,150,240,330,360]){
  const boundary=(CALENDAR_EPOCH+d)*D;
  assert.ok(distance(wildlifeMotion(mammoth,boundary-1).position,wildlifeMotion(mammoth,boundary).position)<.001);
 }
});
test("NPC awareness samples actual outdoor positions and does not change authoritative movement or rewards",()=>{
 let found=null;
 for(let h=6;h<19&&!found;h++){
  const t=E+h*H,entries=wildlifeEntries(t),residents=npcMapEntries(t,8).filter(n=>n.kind==="resident");
  for(const m of entries.filter(m=>m.active&&!m.awareness&&m.category!=="air"&&m.category!=="aquatic")){
   if(!residents.some(n=>distance(n.position,m.position)<=.65))continue;
   const a=creatureAwareness(m,t);if(a?.kind==="npc"){found={m,a,t};break;}
  }
 }
 assert.ok(found);
 const {m,a,t}=found,w=wildlife.find(w=>w.id===m.id),hero=createHero("Путник",0);
 assert.ok(npcMapEntries(t,8).some(n=>n.id===a.id&&distance(n.position,m.position)<=.65));
 assert.deepEqual(wildlifeMotion(w,t),m);
 hero.position={...m.position};
 const near=nearbyWildlife(hero,t);assert.ok(near.some(e=>e.id===m.id));
 assert.ok(creatureMarkup(m.id,t,near,String,(a,b)=>a+":"+b).includes("Реакция на окружение"));
 act(hero,{type:"wildlife-observe",id:m.id},t);assert.equal(hero.gold,25);assert.equal(hero.xp,0);assert.equal(hero.wildlifeJournal[m.species].activity,m.activity);
 assert.throws(()=>act(hero,{type:"wildlife-observe",id:m.id},t+1));
});
