import test from "node:test";import assert from "node:assert/strict";
import {createHero,act,publicHero} from "../src/game.js";
import {generateEnemyPopulation,currentEnemy,enemyPopulationSnapshot} from "../src/game/enemy-population.js";
import {enemyChallengeProfile,enemyChallengeDone} from "../public/enemy-challenges.js";
import {combatMarkup} from "../public/ui/combat-view.js";
import {enemySiteMarkup} from "../public/ui/enemy-view.js";
import {ENEMY_CYCLE} from "../public/data/enemies.js";
import {magicState,spellById,tomeId} from "../public/spells.js";
const t=Math.floor(Date.UTC(2026,11,3)/ENEMY_CYCLE)*ENEMY_CYCLE+60000;
function setup(){const h=createHero("Путник",0),g=generateEnemyPopulation(t).groups.find(g=>g.site==="bleakfalls"),id=g.members[0].id,e=currentEnemy(id,t);h.position={...e.member.position};return {h,e,id};}
const start=(h,id,time=t)=>act(h,{type:"combat-enemy-start",enemy:id},time);
test("server validates encounter ID, range and movement; state survives reload",()=>{const {h,e,id}=setup();const remote=createHero("Другой",0);assert.throws(()=>start(remote,id));assert.throws(()=>start(h,"invented"));start(h,id);assert.equal(h.combat.kind,"enemy");assert.equal(h.combat.maxPoints,enemyChallengeProfile(e.member).points);assert.throws(()=>act(h,{type:"travel",to:"riften"},t));assert.equal(publicHero(h,t).combat.enemyType,e.member.type);const loaded=JSON.parse(JSON.stringify(h));act(loaded,{type:"combat-leave"},t+1);assert.equal(loaded.combat.status,"left");});
test("personal completion grants bounded experience once; a different hero can play the same encounter",()=>{const {h,e,id}=setup();start(h,id);h.combat.points=1;const xp=h.xp;act(h,{type:"combat-strike"},t);assert.equal(h.combat.status,"won");assert.equal(h.xp-xp,enemyChallengeProfile(e.member).xp);assert.ok(enemyChallengeDone(h,id,e.epoch));assert.throws(()=>start(h,id,t+30001));const b=setup().h;start(b,id);assert.equal(b.combat.status,"active");});
test("magic uses the existing round and resource checks in an encounter",()=>{const {h,id}=setup();const s=spellById("flames");h.skills[s.school]=Math.max(h.skills[s.school],s.required);h.inventory[tomeId(s)]=1;act(h,{type:"read-tome",item:tomeId(s)},t);start(h,id);const state=magicState(h);const spell=state.known.find(id=>spellById(id)?.trial);assert.ok(spell);state.right=spell;h.spells=state;const magicka=h.vitals.magicka;act(h,{type:"spell-cast",hand:"right"},t);assert.equal(h.combat.round,1);assert.ok(h.vitals.magicka<magicka);assert.throws(()=>act(h,{type:"spell-cast",hand:"right"},t+1));});
test("epoch expiry closes an active encounter without reward; departure remains possible",()=>{const {h,id}=setup();start(h,id);const xp=h.xp;act(h,{type:"combat-guard"},h.combat.until);assert.equal(h.combat.status,"ended");assert.equal(h.xp,xp);});
test("UI offers local encounter and displays actual enemy identity",()=>{const {h,e,id}=setup(),btn=(n,k)=>n+":"+k;const data=enemyPopulationSnapshot(h,t);assert.ok(enemySiteMarkup(data,e.site,String,btn,h,t).includes("enemy-challenge:"+id));start(h,id);assert.ok(combatMarkup(h,[],t,String,btn).includes(e.member.name));});
