import test from "node:test";
import assert from "node:assert/strict";
import {createHero,act,publicHero} from "../src/game.js";
import {combatProfile,combatReady} from "../public/combat.js";
const time=Date.UTC(2026,11,3);
function hero(){const h=createHero("Путник",0);h.inventory.ironSword=1;h.inventory.ironArmor=1;h.equipped={weapon:"ironSword",body:"ironArmor"};return h;}
test("existing gear and skills determine fantasy combat profile",()=>{
 const h=hero(),p=combatProfile(h);assert.equal(p.skill,"oneHanded");assert.equal(p.armor,25);assert.ok(p.power>combatProfile(createHero("Другой",0)).power);
 h.inventory.ironGreatsword=1;h.equipped.weapon="ironGreatsword";assert.equal(combatProfile(h).skill,"twoHanded");
});
test("server controls rounds, cost, location and movement",()=>{
 const h=hero();act(h,{type:"combat-start",trial:"novice"},time);
 assert.throws(()=>act(h,{type:"travel",to:"riften"},time));
 act(h,{type:"combat-strike",points:9999},time);assert.equal(h.combat.round,1);assert.ok(h.combat.points>0);assert.ok(h.vitals.stamina<100);
 assert.throws(()=>act(h,{type:"combat-strike"},time+1));assert.equal(h.combat.round,1);
 act(h,{type:"combat-guard"},time+1000);assert.equal(h.combat.round,2);
 assert.equal(publicHero(h,time+1000).combat.round,2);
 const loaded=JSON.parse(JSON.stringify(h));assert.deepEqual(loaded.combat,h.combat);
 act(loaded,{type:"combat-leave"},time+1001);assert.equal(loaded.combat.status,"left");
 assert.throws(()=>act(loaded,{type:"combat-start",trial:"novice"},time+1002));
});
test("successful completion grants experience once and develops skills",()=>{
 const h=hero(),xp=h.xp,skill=h.skills.oneHanded;act(h,{type:"combat-start",trial:"novice"},time);
 let t=time;for(let i=0;i<30&&h.combat.status==="active";i++,t+=1000)act(h,{type:"combat-strike"},t);
 assert.equal(h.combat.status,"won");assert.equal(h.xp,xp+12);assert.ok(h.skills.oneHanded>skill);assert.equal(h.combatWins,1);
 assert.throws(()=>act(h,{type:"combat-strike"},t));assert.equal(h.xp,xp+12);
});
test("failed challenge cannot reduce health below one or remove belongings",()=>{
 const h=createHero("Путник",0);act(h,{type:"combat-start",trial:"expert"},time);
 h.vitals.health=2;act(h,{type:"combat-guard"},time);
 assert.equal(h.combat.status,"ended");assert.equal(h.vitals.health,1);assert.equal(h.gold,25);assert.equal(combatReady(h,time).canStart,false);
});
