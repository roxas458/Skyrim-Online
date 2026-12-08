import test from "node:test";
import assert from "node:assert/strict";
import {species,habitats,wildlife,wildlifeById,wildlifeMotion,wildlifeCategory,regionalPopulation,nearbyWildlife} from "../public/wildlife.js";
import {wildlifeDirectory,habitatMarkup,creatureMarkup} from "../public/ui/wildlife-view.js";
import {regionalWildlifeMarkup} from "../public/ui/regional-wildlife-view.js";
import {sites} from "../public/locations.js";
import {distance,validPoint} from "../public/world.js";
import {WORLD_HOUR} from "../public/world-calendar.js";
import {createHero,act} from "../src/game.js";
const t=Date.UTC(2026,11,7)+12*WORLD_HOUR,btn=(n,k)=>n+":"+k;
test("all previous creature identities remain and twelve new species have actual populations",()=>{
 for(let i=1;i<=27;i++)for(let j=1;j<=4;j++)assert.ok(wildlifeById("habitat-"+i+"-"+j));
 for(const id of ["giant","snowsabercat","cavebear","skeever","frostspider","slaughterfish","salmon","hawk","chicken","cow","dog","horse"])assert.ok(wildlife.some(w=>w.species===id));
 assert.equal(species.length,29);assert.equal(habitats.length,45+sites.length);assert.equal(wildlife.length,habitats.reduce((n,h)=>n+h.members.length,0));
 assert.ok(wildlife.every(w=>validPoint(wildlifeMotion(w,t).position)));
});
test("giants and mammoths share herd movement; domestic and aquatic animals stay near their homes",()=>{
 const camps=habitats.filter(h=>h.kind==="herd");assert.ok(camps.length>4);
 for(const h of camps){
  const members=wildlife.filter(w=>w.habitat===h.id&&wildlifeCategory(w.species)==="herd");
  assert.ok(members.some(w=>w.species==="giant"));assert.ok(members.some(w=>w.species==="mammoth"));
  for(const time of [t,t+WORLD_HOUR,t+5*WORLD_HOUR]){
   const motion=members.map(w=>wildlifeMotion(w,time));assert.ok(motion.every(m=>m.group===h.id));
   for(const a of motion)for(const b of motion)assert.ok(distance(a.position,b.position)<3);
  }
 }
 for(const w of wildlife.filter(w=>["domestic","aquatic"].includes(wildlifeCategory(w.species)))){
  const h=habitats.find(h=>h.id===w.habitat),m=wildlifeMotion(w,t);
  assert.ok(distance(h,m.position)<1.6);
 }
});
test("new species use existing server observation rules and appear in the mobile-friendly catalogue",()=>{
 const hero=createHero("Путник",0),w=wildlife.find(w=>w.species==="giant"),m=wildlifeMotion(w,t),before=structuredClone(hero.storyProgress);
 hero.position={...m.position};assert.ok(nearbyWildlife(hero,t).some(e=>e.id===w.id));
 act(hero,{type:"wildlife-observe",id:w.id},t);
 assert.equal(hero.wildlifeJournal.giant.count,1);assert.throws(()=>act(hero,{type:"wildlife-observe",id:w.id},t+1));
 assert.equal(hero.gold,25);assert.equal(hero.xp,0);assert.deepEqual(hero.storyProgress,before);
 assert.ok(wildlifeDirectory(hero,t,nearbyWildlife(hero,t),String,btn).includes("Все виды · 29"));
 assert.ok(habitatMarkup(w.habitat,String,btn).includes("Великан"));
 assert.ok(creatureMarkup(w.id,t,nearbyWildlife(hero,t),String,btn).includes("wildlife-observe:"+w.id));
 assert.ok(regionalWildlifeMarkup("whiterun",t,String,btn).includes("Великан"));
});
