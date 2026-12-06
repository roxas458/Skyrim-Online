import test from "node:test";
import assert from "node:assert/strict";
import {createHero,act} from "../src/game.js";
import {npcs,npcById,memoryFor,npcTask} from "../public/npcs.js";
import {lifeProfile,interests,npcMood,relationStrength,rememberNpcAction} from "../public/npc-life.js";
import {npcMotion} from "../public/npc-movement.js";
import {friendFor,householdFor} from "../public/households.js";
import {dialogueView} from "../public/dialogue.js";
import {npcLifePanel} from "../public/ui/npc-life-view.js";
const H=60000,D=1440000,t=12*H,n=npcById("whiterun-population-00");
test("all existing NPCs have stable personalities, two distinct interests and individual goals",()=>{
 assert.equal(npcs.length,505);
 for(const npc of npcs){const p=lifeProfile(npc);assert.ok(p.personality&&p.goal);assert.equal(new Set(p.interests).size,2);assert.ok(p.interests.every(i=>interests[i]));assert.deepEqual(p,lifeProfile(npc));}
});
test("mood reacts to time, travel and completed regional events",()=>{
 assert.equal(npcMood(n,3*H,npcMotion(n,3*H)).name,"Отдыхает");
 assert.equal(npcMood(n,t,npcMotion(n,t),[{id:"whiterun~0~shelter",count:2,goal:2}]).name,"Воодушевлён");
 assert.equal(npcMood(n,t,{travelling:true}).name,"Сосредоточен");
 assert.deepEqual(npcMood(n,t,npcMotion(n,t)),npcMood(n,t,npcMotion(n,t)));
});
test("friendship develops from scheduled meetings; kinship and reciprocal strengths remain consistent",()=>{
 const friend=friendFor(n.id),kin=householdFor(n.id).members[1],early=21*H+59000,late=early+13*D;
 const a=relationStrength(n,friend,"Друг",early,npcMotion),b=relationStrength(n,friend,"Друг",late,npcMotion);
 assert.ok(b.meetings>a.meetings);assert.ok(b.score>a.score);
 assert.deepEqual(b,relationStrength(friend,n,"Друг",late,npcMotion));
 assert.ok(relationStrength(n,kin,"Брат / сестра",late,npcMotion).score>=55);
});
test("personal interests dialogue is available nearby, goals require trust, history survives reload",()=>{
 const h=createHero("Путник",0);h.position={...npcMotion(n,t).position};
 assert.ok(dialogueView(h,n,t).choices.find(c=>c.id==="plans").locked);
 assert.throws(()=>act(h,{type:"npc-dialogue",npc:n.id,choice:"plans"},t));
 act(h,{type:"npc-dialogue",npc:n.id,choice:"interests"},t);
 assert.ok(dialogueView(h,n,t).line.includes(interests[lifeProfile(n).interests[0]].line));
 act(h,{type:"npc-dialogue",npc:n.id,choice:"back"},t);
 act(h,{type:"npc-dialogue",npc:n.id,choice:"interests"},t);
 const m=memoryFor(JSON.parse(JSON.stringify(h)),n.id);assert.equal(m.meetings,1);assert.equal(m.history.filter(x=>x.topic==="interests").length,1);
});
test("history is bounded, personal requests are remembered and life panel renders real progress",()=>{
 const h=createHero("Путник",0);h.position={...npcMotion(n,t).position};
 act(h,{type:"npc-talk",npc:n.id,topic:"greeting"},t);act(h,{type:"npc-accept",npc:n.id},t);
 const task=npcTask(n);h.inventory[task.item]=task.quantity;act(h,{type:"npc-deliver",npc:n.id},t);
 const m=memoryFor(h,n.id);assert.equal(m.trust,6);assert.ok(m.history.some(x=>x.kind==="help"));
 const html=npcLifePanel(h,n,npcMotion(n,t),t,[],String);assert.ok(html.includes("Помнит оказанную помощь"));assert.ok(html.includes(lifeProfile(n).goal));
 for(let d=1;d<30;d++)rememberNpcAction(m,"npc-talk",t+d*D,"greeting");assert.equal(m.history.length,12);
});
