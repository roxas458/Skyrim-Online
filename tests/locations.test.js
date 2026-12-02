import test from "node:test";
import assert from "node:assert/strict";
import {act,createHero,arrive} from "../src/game.js";
import {sites,site,siteTypes,guardianNames} from "../public/locations.js";
import {cities,city,location,currentLocation,validPoint} from "../public/world.js";
import {improveSkill,skillValue} from "../public/character.js";
function visit(h,id,now){act(h,{type:"travel",to:id},now);const end=h.journey.end;assert.equal(arrive(h,end),true);return end;}
test("35 new map anchors, unique ids, known holds and reachable sites",()=>{assert.equal(sites.length,35);assert.equal(new Set([...cities,...sites].map(p=>p.id)).size,44);for(const p of sites){assert.ok(city(p.hold));assert.ok(validPoint(p));assert.ok(siteTypes[p.type]);const h=createHero("Путник",0);visit(h,p.id,100000);assert.equal(currentLocation(h).id,p.id);assert.ok(h.discovered.includes(p.id));}});
test("discovery is one time and preserves capital-only visited list",()=>{const h=createHero("Путник",0);let t=visit(h,"riverwood",100000);assert.equal(h.xp,8);assert.deepEqual(h.visited,["whiterun"]);t=visit(h,"whiterun",t+1);visit(h,"riverwood",t+1);assert.equal(h.xp,8);});
test("site work requires presence and has cooldown",()=>{const h=createHero("Путник",0);assert.throws(()=>act(h,{type:"site-work",site:"riverwood"},100000));const t=visit(h,"riverwood",100000);act(h,{type:"site-work",site:"riverwood"},t);assert.equal(h.inventory.herb,1);assert.equal(h.vitals.stamina,90);assert.throws(()=>act(h,{type:"site-work",site:"riverwood"},t+1));assert.throws(()=>act(h,{type:"buy",item:"bread"},t+1));});
test("survey cannot be rewarded twice",()=>{const h=createHero("Путник",0),t=visit(h,"bleakfalls",100000);act(h,{type:"survey",site:"bleakfalls"},t);assert.equal(h.gold,35);assert.throws(()=>act(h,{type:"survey",site:"bleakfalls"},t+1));});
test("guardian blessing applies only to its skill group",()=>{const h=createHero("Путник",0),t=visit(h,"guardian",100000);act(h,{type:"guardian",site:"guardian",guardian:"mage"},t);let v=skillValue(h,"alteration");for(let j=0;j<5;j++)improveSkill(h,"alteration");assert.equal(skillValue(h,"alteration"),v+6);v=skillValue(h,"smithing");for(let j=0;j<5;j++)improveSkill(h,"smithing");assert.equal(skillValue(h,"smithing"),v+5);});
test("older heroes gain discovery data without database migration",()=>{const h=createHero("Путник",0);delete h.discovered;delete h.surveyed;delete h.siteWork;const t=visit(h,"riverwood",100000);assert.deepEqual(h.discovered,["riverwood"]);act(h,{type:"site-work",site:"riverwood"},t);assert.equal(h.siteWork.riverwood,t);});
