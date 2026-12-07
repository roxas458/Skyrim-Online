import test from "node:test";import assert from "node:assert/strict";
import {createHero,act} from "../src/game.js";
import {npcById,npcs} from "../public/npcs.js";
import {npcMotion,npcTravelPlan} from "../public/npc-movement.js";
import {ambientExchange,approachGreeting,conversationAudible,voiceStyle} from "../public/ambient-dialogue.js";
import {rumoursAt,rumourText} from "../public/rumours.js";
import {EVENT_EPOCH,eventAt} from "../public/world-events.js";
import {WORLD_DAY} from "../public/world-calendar.js";
import {TRAVEL_CYCLE} from "../public/npc-travel.js";
import {dialogueView} from "../public/dialogue.js";
const t=720000;
function entry(id,x=55.4){return {npc:npcById(id),motion:{place:"whiterun",position:{x,y:56.9},available:true},range:.1};}
test("four alternating family lines and range cancellation",()=>{const h=createHero("Путник",0),a=entry("whiterun-population-00"),b=entry("whiterun-population-01",55.43),lines=ambientExchange([a,b],h,t);assert.equal(lines.length,4);assert.deepEqual(lines.map(l=>l.npc),[a.npc.id,b.npc.id,a.npc.id,b.npc.id]);assert.equal(lines[0].topic,"family");assert.ok(conversationAudible(lines,[a,b]));assert.equal(conversationAudible(lines,[a]),false);assert.equal(conversationAudible(lines,[a,{...b,range:1}]),false);assert.notEqual(ambientExchange([a,b],h,t,new Set(),new Set(["family"]))[0].topic,"family");});
test("greetings recognize memory without changing trust",()=>{const h=createHero("Путник",0),a=entry("whiterun-merchant");h.npcMemory[a.npc.id]={meetings:3,trust:10};const before=JSON.stringify(h),lines=approachGreeting([a],h,t);assert.ok(lines[0].text.includes(h.name));assert.deepEqual(approachGreeting([a],h,t,new Set([a.npc.id])),[]);assert.equal(JSON.stringify(h),before);assert.ok(voiceStyle(a.npc).rate>0);});
test("news travels with actual completed journeys",()=>{let found=null;for(const n of npcs.filter(n=>n.travel||n.migration)){const p=npcTravelPlan(n);for(let i=0;i<20&&!found;i++){const start=Math.ceil((EVENT_EPOCH*WORLD_DAY+p.offset)/TRAVEL_CYCLE)*TRAVEL_CYCLE-p.offset+i*TRAVEL_CYCLE,e=eventAt(p.from,start+p.depart);if(e)found={p,start,e};}if(found)break;}assert.ok(found);const {p,start,e}=found,arrive=start+p.arrive,report=rumoursAt(p.to,arrive).find(r=>r.id===e.id);assert.ok(report);assert.ok(report.arrived<=arrive);assert.equal(report.origin,p.from);assert.ok(rumourText(report,arrive).includes(e.title.toLowerCase()));assert.ok(!rumoursAt(p.to,arrive+2*WORLD_DAY).some(r=>r.id===e.id&&r.arrived===report.arrived));});
test("recognition and regional news are validated dialogue choices",()=>{const h=createHero("Путник",0),n=npcById("whiterun-merchant");h.position={...npcMotion(n,t).position};act(h,{type:"npc-talk",npc:n.id,topic:"greeting"},t);act(h,{type:"npc-dialogue",npc:n.id,choice:"recognition"},t);assert.ok(dialogueView(h,n,t).line);act(h,{type:"npc-dialogue",npc:n.id,choice:"back"},t);act(h,{type:"npc-dialogue",npc:n.id,choice:"rumours"},t);assert.ok(dialogueView(h,n,t).line);});
