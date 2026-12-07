import test from "node:test";
import assert from "node:assert/strict";
import {wildlife,wildlifeMotion,wildlifeEntries,regionalPopulation,nearbyWildlife,wildlifeReaction,habitatById} from "../public/wildlife.js";
import {routineClock,behaviourLabels} from "../public/wildlife-behaviour.js";
import {WORLD_DAY,WORLD_HOUR} from "../public/world-calendar.js";
import {distance} from "../public/world.js";
import {createHero,act} from "../src/game.js";
import {creatureMarkup} from "../public/ui/wildlife-view.js";
const day=Math.floor(Date.UTC(2026,11,7)/WORLD_DAY)*WORLD_DAY,hour=n=>day+n*WORLD_HOUR;
test("inactive cycles freeze movement and resume continuously at the next active window",()=>{
 for(const [cycle,a,b] of [["day",20,23],["night",8,15],["twilight",10,15]]){
  assert.equal(routineClock(cycle,hour(a)).active,false);assert.equal(routineClock(cycle,hour(a)).clock,routineClock(cycle,hour(b)).clock);
 }
 const w=wildlife.find(w=>w.species==="mammoth"),a=wildlifeMotion(w,hour(20)),b=wildlifeMotion(w,hour(29));
 assert.equal(a.activity,"rest");assert.deepEqual(a.position,b.position);
 assert.ok(distance(b.position,wildlifeMotion(w,hour(30)+1).position)<.001);
 assert.notDeepEqual(b.position,wildlifeMotion(w,hour(32)).position);
});
test("three wolf packs follow shared routes and old creature IDs remain",()=>{
 for(const id of ["habitat-1","habitat-4","habitat-19"]){
  const pack=wildlife.filter(w=>w.habitat===id&&w.species==="wolf");assert.equal(pack.length,3);
  for(const t of [hour(7),hour(17),hour(21)]){
   const motions=pack.map(w=>wildlifeMotion(w,t));
   assert.ok(motions.every(m=>m.group===id+":wolf"&&m.companions===2&&m.activity==="pack"));
   for(const a of motions)for(const b of motions)assert.ok(distance(a.position,b.position)<3);
  }
 }
 assert.ok(wildlife.length>224);
 for(const t of [hour(7),hour(12),hour(22)]){const entries=wildlifeEntries(t),pop=regionalPopulation(t);assert.equal(pop.reduce((n,r)=>n+Object.values(r.activities).reduce((a,b)=>a+b,0),0),wildlife.length);assert.ok(entries.every(m=>behaviourLabels[m.activity]));assert.deepEqual(entries[0],wildlifeMotion(wildlife[0],t));}
});
test("player-relative reactions do not alter shared motion and observations preserve activity",()=>{
 const now=hour(12),w=wildlife.find(w=>w.species==="giant"),m=wildlifeMotion(w,now),h=createHero("Путник",0);
 h.position={...m.position};assert.equal(wildlifeReaction(m,h,now).id,"alert");
 const far=createHero("Другой",0);far.position={x:2,y:2};assert.equal(wildlifeReaction(m,far,now),null);
 assert.deepEqual(wildlifeMotion(w,now),m);
 const near=nearbyWildlife(h,now);assert.equal(near.find(e=>e.id===w.id).reaction.id,"alert");
 assert.ok(creatureMarkup(w.id,now,near,String,(n,k)=>n+":"+k).includes("Реакция:"));
 act(h,{type:"wildlife-observe",id:w.id},now);assert.equal(h.wildlifeJournal.giant.activity,"herd");assert.equal(h.wildlifeJournal.giant.reaction,"alert");assert.equal(h.gold,25);
 h.interior={building:"whiterun-inn",position:{x:50,y:85},move:null};assert.equal(wildlifeReaction(m,h,now),null);
});
