import {GAME_VERSION} from "../public/title.js";
import test from "node:test";import assert from "node:assert/strict";
import {createHero,act} from "../src/game.js";
import {questEntries,playerStats,journalDate} from "../public/quest-journal.js";
import {journalMarkup,defaultJournalState,journalSelection} from "../public/ui/journal-view.js";
import {npcById,npcTask} from "../public/npcs.js";
import {npcMotion} from "../public/npc-movement.js";
import {location} from "../public/world.js";
const time=720000,btn=(label,key)=>label+":"+key;
test("journal uses real delivery objectives, progress, destinations and completed records",()=>{
 const h=createHero("Путник",0);act(h,{type:"accept"},time);
 let q=questEntries(h,time).find(q=>q.id==="main:whiterun");assert.equal(q.status,"active");assert.ok(q.description.includes("Запечатанный атлас"));assert.deepEqual(q.objectives.map(o=>o.done),[true,false,false]);assert.equal(q.target,"locate:morthal");
 act(h,{type:"travel",to:"morthal"},time);const end=h.journey.end;act(h,{type:"deliver"},end);q=questEntries(h,end).find(q=>q.id==="main:whiterun");assert.equal(q.status,"done");assert.ok(q.objectives.every(o=>o.done));
});
test("NPC objectives reflect quantities, old and expired events remain correctly labeled",()=>{
 const h=createHero("Путник",0),n=npcById("whiterun-merchant"),task=npcTask(n);
 h.position={...npcMotion(n,time).position};act(h,{type:"npc-talk",npc:n.id,topic:"greeting"},time);act(h,{type:"npc-accept",npc:n.id},time);h.inventory[task.item]=1;
 h.eventTasks={"whiterun~1~fair":{id:"whiterun~1~fair",place:"whiterun",title:"Ярмарка",status:"active",end:time-1}};
 const entries=questEntries(h,time);assert.ok(entries.find(q=>q.id==="npc:"+n.id).objectives[0].text.includes("1/2"));assert.equal(entries.find(q=>q.category==="event").status,"expired");
});
test("three tabs and selection render real stats; empty filters never show unrelated quest",()=>{
 const h=createHero("Путник",0),state=defaultJournalState();act(h,{type:"accept"},time);
 const markup=()=>journalMarkup({hero:h,time,state,esc:String,btn});let html=markup();assert.ok(html.includes("Письмо сквозь туман")&&html.includes("Задачи")&&html.includes("journal-tab:stats")&&html.includes("journal-tab:system"));
 state.category="people";assert.equal(journalSelection(h,time,state).selected,null);assert.ok(markup().includes("В этой категории пока нет заданий"));
 state.tab="stats";assert.ok(markup().includes("Путник"));assert.equal(playerStats(h,time).general.find(x=>x[0]==="Раса")[1],"Норд");
 state.tab="system";assert.ok(markup().includes("title-settings"));assert.ok(markup().includes(GAME_VERSION.replace("+",".")));assert.ok(journalDate(time+36000).includes("12:36"));
});
