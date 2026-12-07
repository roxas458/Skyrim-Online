import test from "node:test";
import assert from "node:assert/strict";
import {regionalLore,cultureLore} from "../public/data/regional-lore.js";
import {cities,races,goods} from "../public/world.js";
import {loreById,shelfTitles} from "../public/books.js";
import {storyById,storyQuests,storyReady,storyRecord} from "../public/story-quests.js";
import {npcById} from "../public/npcs.js";
import {npcMotion} from "../public/npc-movement.js";
import {createHero,act} from "../src/game.js";
import {questEntries} from "../public/quest-journal.js";
import {loreAtlas,regionLoreMarkup} from "../public/ui/regional-lore-view.js";
test("nine regional books are available on local shelves and catalogue, ten cultures match race indices",()=>{
 assert.deepEqual(regionalLore.map(p=>p.id).sort(),cities.map(c=>c.id).sort());
 for(const p of regionalLore){assert.equal(loreById(p.book).pages.length,4);assert.ok(goods.some(g=>g.id===p.book));assert.ok(shelfTitles({place:p.id,kind:"inn"}).includes(p.book));assert.ok(shelfTitles({place:p.id,kind:"court"}).includes(p.book));}
 assert.equal(cultureLore.length,races.length);assert.deepEqual(cultureLore.map(p=>p.race),races.map((_,i)=>i));
});
test("new regional side quest respects reading, contact and once-only reward",()=>{
 const h=createHero("Путник",0),q=storyById("plains-chronicle"),t=12*60000,n=npcById(q.first.npc),m=npcMotion(n,t);
 h.position={...m.position};h.place=m.place;h.journey=null;h.interior=m.interior?{building:m.interior.building,position:{...m.interior.position},move:null}:null;
 act(h,{type:"story-start",quest:q.id},t);
 assert.equal(storyReady(h,q.first),false);assert.throws(()=>act(h,{type:"story-advance",quest:q.id,stage:0},t));
 h.readBooks[q.first.target]={page:2,furthest:4};assert.equal(storyReady(h,q.first),true);
 act(h,{type:"story-advance",quest:q.id,stage:0},t);assert.equal(storyRecord(h,q).status,"done");assert.throws(()=>act(h,{type:"story-advance",quest:q.id,stage:0},t));assert.equal(questEntries(h,t).find(e=>e.id==="story:"+q.id).status,"done");
 const btn=(n,k)=>n+":"+k;assert.ok(loreAtlas(h,t,String,btn).includes("lore-region:whiterun"));assert.ok(regionLoreMarkup(h,"whiterun",t,String,btn).includes("story-info:plains-chronicle"));
});
