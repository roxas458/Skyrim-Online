import test from "node:test";
import assert from "node:assert/strict";
import {performance} from "node:perf_hooks";
import {npcs} from "../public/npcs.js";
import {npcMotion,npcMapEntries,npcsPresent} from "../public/npc-movement.js";
import {wildlifeEntries,nearbyWildlife,wildlifeReaction,wildlifeEncounter,habitats,HABITAT_MARGIN} from "../public/wildlife.js";
import {location,distance,goods,cities} from "../public/world.js";
import {viewportTest} from "../public/ui/map-viewport.js";
import {caravans,deliveryStock,deliveryRevision,deliveredToday,arrivalAtOrBefore} from "../public/caravans.js";
import {shops} from "../public/settlements.js";
import {stockState,economyQuote} from "../public/economy.js";
import {createHero} from "../src/game.js";
const day=Date.UTC(2026,11,7),H=60000;
const viewports=[viewportTest({left:-900,top:-600,width:2400,height:1800},390,844),viewportTest({left:-2600,top:-1700,width:4400,height:3600},1280,720),viewportTest({left:0,top:0,width:640,height:500},640,500)];
test("viewport culling retains exact full-calculation NPC markers at several zooms and schedule boundaries",()=>{
 for(const t of [day+8*H-1,day+8*H,day+12*H+12345,day+22*H,day+24*H]){
  for(const zoom of [1,4,8,12]){
   const full=npcMapEntries(t,zoom);
   for(const visible of viewports)assert.deepEqual(npcMapEntries(t,zoom,visible),full.filter(e=>visible(e.position)));
  }
  const motion=npcs.map(n=>({n,p:npcMotion(n,t).place}));
  for(const place of new Set(npcs.map(n=>n.place)))assert.deepEqual(npcsPresent(place,t),motion.filter(x=>x.p===place).map(x=>x.n));
 }
});
test("habitat culling and local wildlife query equal full enumeration with reactions and encounter",()=>{
 const h=createHero("Путник",0);
 for(const t of [day,day+6*H-1,day+6*H,day+12*H+1234,day+19*H,day+24*H]){
  const all=wildlifeEntries(t);
  for(const visible of viewports)assert.deepEqual(wildlifeEntries(t,p=>visible(p,HABITAT_MARGIN)).filter(e=>visible(e.position)),all.filter(e=>visible(e.position)));
  for(const p of [...habitats,...cities]){
   h.position={x:p.x,y:p.y};
   for(const radius of [1.6,2.4,4]){
    const brute=all.map(e=>({...e,distance:distance(h.position,e.position)})).filter(e=>e.distance<=radius).map(e=>({...e,reaction:wildlifeReaction(e,h,t)})).sort((a,b)=>a.distance-b.distance||a.id.localeCompare(b.id));
    assert.deepEqual(nearbyWildlife(h,t,radius),brute);
   }
  }
  h.position={x:50,y:50};h.journey={from:h.position,target:{x:51,y:51},start:t,end:t+100000};const near=nearbyWildlife(h,t);assert.deepEqual(wildlifeEncounter(h,t,near),wildlifeEncounter(h,t));h.journey=null;
 }
});
test("trade reuse and cargo lookup preserve price and exact arrival boundaries",()=>{
 const h=createHero("Путник",0);
 for(const c of caravans){
  const arrival=arrivalAtOrBefore(c,day+12*H);
  for(const t of [arrival-1,arrival,arrival+1]){
   const shop=shops(c.to).find(s=>s.id===c.shop);
   for(const g of goods){
    const brute=caravans.filter(v=>v.to===c.to&&v.shop===shop.id&&deliveredToday(v,t)).reduce((n,v)=>n+(v.cargo[g.id]||0),0);
    assert.equal(deliveryStock(c.to,shop.id,g.id,t),brute);
    const stock=stockState(c.to,shop,g,t,-2);assert.deepEqual(economyQuote(g,c.to,shop,t,h,-2,stock),economyQuote(g,c.to,shop,t,h,-2));
   }
   assert.equal(deliveryRevision(c.to,t),caravans.filter(v=>v.to===c.to&&deliveredToday(v,t)).map(v=>v.id+":"+arrivalAtOrBefore(v,t)).join("|"));
  }
 }
});
test("bounded culling reduces candidate work; report timings without flaky time assertions",t=>{
 const visible=viewportTest({left:-2500,top:-1700,width:5000,height:3600},390,844),time=day+12*H;
 const locals=npcs.filter(n=>!n.travel&&!n.migration),candidates=locals.filter(n=>visible(location(n.place),.75)).length;
 const habitatCandidates=habitats.filter(h=>visible(h,HABITAT_MARGIN)).length;
 assert.ok(candidates<locals.length);assert.ok(habitatCandidates<habitats.length);
 function sample(fn){const start=performance.now();for(let i=0;i<20;i++)fn(time+i*100);return Math.round((performance.now()-start)*100)/100;}
 const fullNpc=sample(n=>npcMapEntries(n,8).filter(e=>visible(e.position))),culledNpc=sample(n=>npcMapEntries(n,8,visible));
 const fullWild=sample(n=>wildlifeEntries(n).filter(e=>visible(e.position))),culledWild=sample(n=>wildlifeEntries(n,h=>visible(h,HABITAT_MARGIN)).filter(e=>visible(e.position)));
 t.diagnostic("PERF locals "+locals.length+" -> "+candidates+"; habitats "+habitats.length+" -> "+habitatCandidates+"; 20 frames NPC "+fullNpc+" -> "+culledNpc+" ms; wildlife "+fullWild+" -> "+culledWild+" ms");
});
