import test from "node:test";
import assert from "node:assert/strict";
import {conversationMarkup,conversationMove} from "../public/ui/immersive-dialogue.js";
import {dialogueView} from "../public/dialogue.js";
import {createHero} from "../src/game.js";
import {npcById,npcReply,memoryFor} from "../public/npcs.js";
import {npcMotion} from "../public/npc-movement.js";
import {seedCivilWar} from "../public/civil-war.js";
const n=npcById("whiterun-merchant"),t=12*60000,m=npcMotion(n,t),esc=s=>String(s).replaceAll("&","&amp;").replaceAll("<","&lt;").replaceAll('"',"&quot;");
test("immersive conversation retains every available server choice and marks locked choices",()=>{
 const h=createHero("Путник",0),v=dialogueView(h,n,t),html=conversationMarkup(h,n,m,t,esc,"main",seedCivilWar(0));
 assert.ok(html.includes('class="immersive-conversation"'));assert.ok(html.includes(esc(v.line)));assert.ok(html.includes(esc(n.name)));assert.ok(html.includes("npc-details:"+n.id));
 for(const o of v.choices){assert.ok(html.includes(esc(o.label)));assert.equal(html.includes('data-do="npc-dialogue:'+n.id+':'+o.id+'"'),!o.locked);}
 assert.ok(html.includes("npc-province:"+n.id));assert.ok(html.includes('data-do="close"'));
});
test("quick questions display actual last reply and include validated topics",()=>{
 const h=createHero("Путник",0);h.npcMemory[n.id]={meetings:1,trust:1,lastTopic:"life"};
 const html=conversationMarkup(h,n,m,t,esc,"quick");assert.ok(html.includes(esc(npcReply(n,memoryFor(h,n.id),"life"))));assert.ok(html.includes("npc-talk:"+n.id+":life"));assert.ok(html.includes("npc:"+n.id));
});
test("keyboard selection wraps, skips absent choices and supports first and last",()=>{
 const items=[1,2,3];assert.equal(conversationMove(items,0,"ArrowUp"),2);assert.equal(conversationMove(items,2,"ArrowDown"),0);assert.equal(conversationMove(items,1,"Home"),0);assert.equal(conversationMove(items,1,"End"),2);assert.equal(conversationMove([],-1,"ArrowDown"),-1);
});
