import test from "node:test";
import assert from "node:assert/strict";
import {sideStories} from "../public/data/side-stories.js";
import {sideStoryRows,sideStoryStatus,sideRumor,sideDialogueStories} from "../public/side-stories.js";
import {storyById,storyStage,storyRecord,storyReady} from "../public/story-quests.js";
import {cities,location,pointOf,goods} from "../public/world.js";
import {localProfile} from "../public/location-development.js";
import {site,canSurveySite} from "../public/locations.js";
import {npcById} from "../public/npcs.js";
import {npcMotion} from "../public/npc-movement.js";
import {dungeonById} from "../public/dungeons.js";
import {loreById} from "../public/books.js";
import {createHero,act} from "../src/game.js";
import {buildingById,objectsFor,objectApproach,entryPoint,INTERIOR_EPOCH} from "../public/interiors.js";
import {sideStoryDirectory} from "../public/ui/side-story-view.js";
import {questEntries} from "../public/quest-journal.js";
const t=INTERIOR_EPOCH+12*60000+59000;
function near(h,id){const m=npcMotion(npcById(id),t);h.position={...m.position};h.place=m.place;h.journey=null;h.interior=m.interior?{building:m.interior.building,position:{...m.interior.position},move:null}:null;}
test("twelve regional stories cover all nine holds with valid objective references",()=>{
 assert.equal(sideStories.length,12);assert.equal(sideStories.filter(q=>q.branches.length===2).length,6);
 assert.deepEqual([...new Set(sideStories.map(q=>q.hold))].sort(),cities.map(c=>c.id).sort());
 for(const q of sideStories){assert.equal(storyById(q.id),q);if(q.requires)assert.ok(storyById(q.requires));
 for(const s of [q.first,...q.branches.map(b=>b.stage),q.last].filter(Boolean)){
 assert.ok(npcById(s.npc),s.npc);if(s.kind==="record"){assert.ok(localProfile(s.target)?.record,s.target);assert.ok(buildingById(s.target+"-hall"),s.target);}
 if(s.kind==="survey")assert.ok(canSurveySite(site(s.target)),s.target);
 if(s.kind==="dungeon")assert.ok(dungeonById(s.target));if(s.kind==="book")assert.ok(loreById(s.target));if(s.kind==="supply")assert.ok(goods.some(g=>g.id===s.target));
 }}
});
test("local record is required, journal guides to objective, and reward and follow-up are gated",()=>{
 let h=createHero("Путник",0),q=storyById("side-old-watch"),next=storyById("side-watch-epilogue");
 near(h,next.first.npc);assert.throws(()=>act(h,{type:"story-start",quest:next.id},t));
 near(h,q.first.npc);act(h,{type:"story-start",quest:q.id},t);act(h,{type:"story-advance",quest:q.id,stage:0,choice:"tower"},t);
 const s=storyStage(q,storyRecord(h,q));assert.equal(storyReady(h,s),false);assert.equal(questEntries(h,t).find(e=>e.id==="story:"+q.id).target,"locate:westernwatch");
 assert.throws(()=>act(h,{type:"story-advance",quest:q.id,stage:1},t));
 const b=buildingById("westernwatch-hall");h.position=pointOf(location("westernwatch"));h.place="westernwatch";h.interior=null;act(h,{type:"interior-enter",building:b.id},t);
 h.interior.position=objectApproach(b,objectsFor(b).find(o=>o.id==="local-record"),entryPoint());act(h,{type:"site-record"},t);
 assert.ok(storyReady(h,s));h=JSON.parse(JSON.stringify(h));near(h,s.npc);act(h,{type:"story-advance",quest:q.id,stage:1},t);
 near(h,q.last.npc);const gold=h.gold;act(h,{type:"story-advance",quest:q.id,stage:2},t);assert.equal(h.gold,gold+48);
 assert.throws(()=>act(h,{type:"story-advance",quest:q.id,stage:2},t));assert.equal(sideStoryStatus(h,next),"available");assert.ok(sideDialogueStories(h,next.first.npc).includes(next));
});
test("survey uses real exploration, rumors rotate and completed stories leave the available pool",()=>{
 const h=createHero("Путник",0),q=storyById("side-river-garden");near(h,q.first.npc);act(h,{type:"story-start",quest:q.id},t);assert.throws(()=>act(h,{type:"story-advance",quest:q.id,stage:0},t));
 h.position=pointOf(location("eldergleam"));h.place="eldergleam";h.interior=null;act(h,{type:"survey",site:"eldergleam"},t);near(h,q.first.npc);act(h,{type:"story-advance",quest:q.id,stage:0},t);
 assert.equal(sideStoryStatus(h,q),"done");assert.equal(sideRumor(h,"windhelm",t),null);
 assert.equal(sideRumor(h,"solitude",t).id,"side-lighthouse");
 assert.equal(sideStoryRows(h,"windhelm","done").length,1);const html=sideStoryDirectory(h,"windhelm","done",String,(n,k)=>n+":"+k);assert.ok(html.includes(q.title));assert.ok(!html.includes("Смотритель без башни"));
});
