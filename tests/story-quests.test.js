import test from "node:test";
import assert from "node:assert/strict";
import {createHero,act} from "../src/game.js";
import {storyQuests,storyById,storyRecord,storyStage,storyReady,storyEnding,storyObjective} from "../public/story-quests.js";
import {npcById,memoryFor} from "../public/npcs.js";
import {npcMotion} from "../public/npc-movement.js";
import {goods} from "../public/world.js";
import {loreById} from "../public/books.js";
import {dungeonById} from "../public/dungeons.js";
import {guildById} from "../public/guilds.js";
import {allSkills} from "../public/character.js";
import {questEntries} from "../public/quest-journal.js";
import {storyMarkup,npcStoryPanel} from "../public/ui/story-view.js";
const t=12*60000, q=storyById("white-river");
function near(h,id){const n=npcById(id),m=npcMotion(n,t);h.position={...m.position};h.place=m.place;h.journey=null;h.interior=m.interior?{building:m.interior.building,position:{...m.interior.position},move:null}:null;}
const start=(h,q)=>act(h,{type:"story-start",quest:q.id},t);
const advance=(h,q,stage,choice)=>act(h,{type:"story-advance",quest:q.id,stage,...(choice?{choice}:{})},t);
test("all thirty-four quests point at valid existing NPCs, books, skills, supplies, factions and dungeons",()=>{
 assert.equal(storyQuests.length,34);assert.equal(storyQuests.filter(q=>q.branches.length===2).length,21);assert.equal(new Set(storyQuests.map(q=>q.id)).size,34);
 for(const q of storyQuests)for(const s of [q.first,...q.branches.map(b=>b.stage),q.last].filter(Boolean)){
  assert.ok(npcById(s.npc),q.id+': missing NPC '+s.npc);if(s.kind==="book")assert.ok(loreById(s.target));if(s.kind==="supply")assert.ok(goods.some(g=>g.id===s.target));if(s.kind==="dungeon")assert.ok(dungeonById(s.target));if(s.kind==="guild")assert.ok(guildById(s.target));if(s.kind==="skill")assert.ok(allSkills.some(([id])=>id===s.target));
 }
});
test("branch selection is gated by location and completed goal, immutable, persisted and rewarded once",()=>{
 let h=createHero("Путник",0);assert.throws(()=>start(h,q));near(h,q.first.npc);start(h,q);assert.throws(()=>start(h,q));assert.throws(()=>advance(h,q,0,"hearth"));h.readBooks.loreRoads={page:8,furthest:10};assert.throws(()=>advance(h,q,0,"fake"));advance(h,q,0,"hearth");assert.equal(storyStage(q,storyRecord(h,q)).kind,"supply");assert.throws(()=>advance(h,q,0,"archive"));
 h=JSON.parse(JSON.stringify(h));near(h,"riverwood-torven");assert.throws(()=>advance(h,q,1));h.inventory.bread=3;advance(h,q,1);assert.equal(h.inventory.bread,0);assert.throws(()=>advance(h,q,2));near(h,q.first.npc);advance(h,q,2);assert.equal(h.gold,73);assert.equal(h.xp,18);assert.equal(storyRecord(h,q).status,"done");assert.ok(storyEnding(q,storyRecord(h,q)).includes("общий стол"));assert.throws(()=>advance(h,q,2));assert.equal(memoryFor(h,"riverwood-torven").trust,1);
});
test("alternative route has different objectives, outcome and reward",()=>{
 const h=createHero("Путник",0);near(h,q.first.npc);start(h,q);h.readBooks.loreRoads={furthest:10};advance(h,q,0,"archive");near(h,"riverwood-alven");advance(h,q,1);near(h,q.first.npc);advance(h,q,2);assert.equal(h.gold,63);assert.equal(h.xp,22);assert.ok(storyEnding(q,storyRecord(h,q)).includes("библиотеке"));
});
test("side quests and old saves work; journal includes new stories and guilds",()=>{
 const h=createHero("Путник",0),side=storyById("warm-bridge");delete h.storyProgress;near(h,side.first.npc);start(h,side);assert.throws(()=>advance(h,side,0));h.inventory.bread=3;advance(h,side,0);assert.equal(h.gold,51);h.faction="Соратники";const entries=questEntries(h,t);assert.equal(entries.find(e=>e.id==="story:"+side.id).status,"done");assert.ok(entries.some(e=>e.id==="guild:companions"));assert.ok(entries.some(e=>e.id==="misc:history"));
});
test("UI links actual stage, hides impossible actions and offers both paths when eligible",()=>{
 const h=createHero("Путник",0),btn=(n,k)=>n+":"+k;near(h,q.first.npc);assert.ok(npcStoryPanel(h,npcById(q.first.npc),String,btn).includes(q.title));assert.ok(storyMarkup(h,q,t,String,btn).includes("story-start:"+q.id));start(h,q);assert.ok(!storyMarkup(h,q,t,String,btn).includes("story-advance:"+q.id));h.readBooks.loreRoads={furthest:10};const html=storyMarkup(h,q,t,String,btn);assert.ok(html.includes("story-advance:"+q.id+":0:archive"));assert.ok(html.includes("story-advance:"+q.id+":0:hearth"));
});
