import test from "node:test";
import assert from "node:assert/strict";
import {wildlife,species,habitats,wildlifeEntries,wildlifeMotion,regionalPopulation,nearbyWildlife,wildlifeEncounter} from "../public/wildlife.js";
import {createHero,act} from "../src/game.js";
import {validPoint} from "../public/world.js";
import {sites} from "../public/locations.js";
import {WORLD_HOUR} from "../public/world-calendar.js";
const t=Date.UTC(2026,11,3);
test("wildlife has stable unique identities and nine regional populations",()=>{
 assert.equal(species.length,29);assert.equal(habitats.length,45+sites.length);assert.equal(wildlife.length,habitats.reduce((n,h)=>n+h.members.length,0));
 assert.equal(new Set(wildlife.map(w=>w.id)).size,wildlife.length);
 const pop=regionalPopulation(t);assert.equal(pop.length,9);assert.equal(pop.reduce((n,r)=>n+r.total,0),wildlife.length);
 assert.ok(pop.every(r=>r.total>=(r.region==="whiterun"?28:["solitude","windhelm"].includes(r.region)?26:24)));
});
test("shared world time gives deterministic valid moving positions and activity",()=>{
 const a=wildlifeEntries(t),b=wildlifeEntries(t+WORLD_HOUR);
 assert.deepEqual(a,wildlifeEntries(t));assert.ok(a.every(w=>validPoint(w.position)));
 assert.ok(a.some((w,i)=>w.position.x!==b[i].position.x));
 assert.ok(a.some((w,i)=>w.active!==wildlifeEntries(t+12*WORLD_HOUR)[i].active));
});
test("observation is checked server side and is preserved without duplicate rewards",()=>{
 const h=createHero("Путник",0),w=wildlife[0],m=wildlifeMotion(w,t);
 assert.throws(()=>act(h,{type:"wildlife-observe",id:w.id},t));
 h.position=m.position;assert.ok(nearbyWildlife(h,t).some(e=>e.id===w.id));
 act(h,{type:"wildlife-observe",id:w.id},t);assert.equal(h.wildlifeJournal[w.species].count,1);
 assert.throws(()=>act(h,{type:"wildlife-observe",id:w.id},t+1));
 assert.equal(JSON.parse(JSON.stringify(h)).wildlifeJournal[w.species].count,1);
 assert.equal(h.xp,0);assert.equal(h.gold,25);
 h.interior={building:"whiterun-inn",position:{x:50,y:85},move:null};
 assert.deepEqual(nearbyWildlife(h,t),[]);
 assert.throws(()=>act(h,{type:"wildlife-observe",id:w.id},t+30001));
});
test("travel encounters use current proximity without interrupting the route",()=>{
 const h=createHero("Путник",0),w=wildlifeMotion(wildlife[0],t);
 h.position=w.position;act(h,{type:"walk",point:{x:w.position.x+2,y:w.position.y}},t);
 const j=structuredClone(h.journey);assert.ok(wildlifeEncounter(h,t));assert.deepEqual(h.journey,j);
 assert.equal(wildlifeEncounter(h,j.end),null);
});
