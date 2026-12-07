import test from "node:test";
import assert from "node:assert/strict";
import {worldCanon,dragonbornBookId,helgenNoteId} from "../public/data/world-canon.js";
import {dragonbornRumour} from "../public/dragonborn-lore.js";
import {loreById,shelfTitles} from "../public/books.js";
import {npcById,memoryFor} from "../public/npcs.js";
import {npcMotion} from "../public/npc-movement.js";
import {dialogueView} from "../public/dialogue.js";
import {buildingById} from "../public/interiors.js";
import {createHero,act} from "../src/game.js";
import {canonMarkup} from "../public/ui/regional-lore-view.js";
import {campaignMarkup} from "../public/ui/campaign-view.js";
import {prologueMarkup} from "../public/ui/prologue-view.js";
import {initialPrologue} from "../public/prologue.js";
const t=720000,btn=(n,k)=>n+":"+k;
test("timeline separates player and legendary Dragonborn without changing hero or story state",()=>{
 const h=createHero("Путник",0),before=structuredClone(h);
 assert.equal(worldCanon.year,201);assert.equal(worldCanon.dragonborn.playable,false);
 assert.ok(canonMarkup(h,t,String,btn).includes("Отдельный легендарный персонаж"));
 assert.ok(campaignMarkup(h,String,btn).includes("Твоя собственная история"));
 assert.ok(prologueMarkup(initialPrologue(),String).includes("после Хелгена"));
 assert.deepEqual(h,before);
});
test("new original books resolve from existing shelves and rumours vary by location",()=>{
 assert.equal(loreById(dragonbornBookId).pages.length,10);
 assert.equal(loreById(helgenNoteId).pages.length,1);
 assert.ok(shelfTitles(buildingById("whiterun-inn")).includes(helgenNoteId));
 assert.ok(shelfTitles(buildingById("whiterun-court")).includes(dragonbornBookId));
 assert.notEqual(dragonbornRumour(npcById("whiterun-inn")),dragonbornRumour(npcById("riften-inn")));
});
test("Dragonborn topic uses ordinary server-validated NPC conversation and persists in memory",()=>{
 const n=npcById("whiterun-inn"),h=createHero("Путник",0),m=npcMotion(n,t);
 assert.ok(dialogueView(h,n,t).choices.some(c=>c.id==="dragonborn"));
 h.position={...m.position};h.place=m.place;h.interior=m.interior?{building:m.interior.building,position:{...m.interior.position}}:null;
 act(h,{type:"npc-dialogue",npc:n.id,choice:"dragonborn"},t);
 assert.equal(memoryFor(h,n.id).dialogue.node,"dragonborn");
 assert.equal(dialogueView(h,n,t).line,dragonbornRumour(n,m.place,t));
 assert.throws(()=>act(h,{type:"npc-dialogue",npc:"riften-inn",choice:"dragonborn"},t));
});
