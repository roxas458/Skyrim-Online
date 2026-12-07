import test from "node:test";
import assert from "node:assert/strict";
import {createHero,act} from "../src/game.js";
import {npcs,npcById,memoryFor} from "../public/npcs.js";
import {dialogueView,dialogueState,dialogueTransition,DIALOGUE_NODES} from "../public/dialogue.js";
import {localStories,roleDialogue,individualDialogue} from "../public/data/npcs/dialogue.js";
import {location,pointOf} from "../public/world.js";
import {npcMotion} from "../public/npc-movement.js";
import {advancedDialogue,dialogueJournal} from "../public/ui/dialogue-view.js";
const time=12*60000,npc=npcById("whiterun-merchant"),id=npc.id;
const choose=(h,choice,t=time,n=id)=>{if(n===id&&!h.journey)h.position=pointOf(npcMotion(npc,time).position);return act(h,{type:"npc-dialogue",npc:n,choice},t);};
test("all NPCs have dialogue data and valid local clues",()=>{
 const h=createHero("Путник",0);
 for(const n of npcs){assert.ok(roleDialogue[n.role]);assert.ok(location(localStories[n.place][1]));const v=dialogueView(h,n);assert.ok(v.line);assert.ok(v.personality);assert.ok(v.choices.every(c=>DIALOGUE_NODES.includes(c.to)));}
 for(const key of Object.keys(individualDialogue))assert.ok(npcById(key));
});
test("branches validate current node and do not award repeated trust",()=>{
 const h=createHero("Путник",0);assert.throws(()=>choose(h,"helpful"));choose(h,"values");choose(h,"helpful");assert.equal(memoryFor(h,id).trust,2);
 choose(h,"back");choose(h,"values");assert.throws(()=>choose(h,"independent"));choose(h,"recall");choose(h,"back");assert.equal(memoryFor(h,id).trust,2);assert.equal(dialogueState(JSON.parse(JSON.stringify(h)),npc).stance,"helpful");
});
test("reputation, skill and trust gate special options",()=>{
 const h=createHero("Путник",0);for(const key of ["speech","trust","reputation"])assert.throws(()=>choose(h,key));
 h.skills.speech=30;choose(h,"speech");choose(h,"back");h.npcMemory[id].trust=5;choose(h,"trust");choose(h,"back");h.localContracts.whiterun={total:2};choose(h,"reputation");assert.equal(dialogueState(h,npc).node,"reputation");
});
test("local clues are saved without awarding discoveries",()=>{
 const h=createHero("Путник",0),xp=h.xp;choose(h,"local");choose(h,"story");assert.equal(dialogueState(h,npc).clue,"bleakfalls");assert.equal(h.xp,xp);assert.deepEqual(h.discovered,[]);
 const btn=(label,key)=>label+":"+key;assert.ok(advancedDialogue(h,npc,String,btn).includes("locate:bleakfalls"));assert.ok(dialogueJournal(h,npcs,location,String,btn).includes("locate:bleakfalls"));
});
test("server rejects remote, sleeping and malformed dialogue actions",()=>{
 const h=createHero("Путник",0);assert.throws(()=>choose(h,"profession",3*60000));assert.throws(()=>choose(h,"profession",time,"riften-merchant"));assert.throws(()=>choose(h,"constructor"));assert.throws(()=>choose(h,{}));assert.equal(dialogueState(h,npc).node,"root");
});
test("previous NPC requests and short topics still work",()=>{
 const h=createHero("Путник",0);h.position=pointOf(npcMotion(npc,time).position);act(h,{type:"npc-talk",npc:id,topic:"greeting"},time);act(h,{type:"npc-accept",npc:id},time);choose(h,"task");assert.ok(dialogueView(h,npc).line.includes("припасы"));assert.equal(memoryFor(h,id).task,"active");assert.equal(memoryFor(h,id).trust,1);
});
