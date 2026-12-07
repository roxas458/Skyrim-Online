import test from "node:test";import assert from "node:assert/strict";
import {households,householdFor,householdsAt,friendFor,relationsFor,householdDemand,householdPresence} from "../public/households.js";
import {npcs,npcById} from "../public/npcs.js";
import {npcAnchors,npcMotion,npcsPresent} from "../public/npc-movement.js";
import {settlementSummary} from "../public/economy.js";
import {dialogueView} from "../public/dialogue.js";
import {createHero,act} from "../src/game.js";
import {familyPanel,householdDialog} from "../public/ui/household-view.js";
import {dailyWarehouse,seedWarehouse} from "../public/warehouse.js";
const H=60000;
test("all 432 generated adults belong to 108 stable four-member households; reciprocal kin and friends",()=>{
 assert.equal(households.length,108);assert.equal(new Set(households.flatMap(h=>h.members.map(n=>n.id))).size,432);
 assert.equal(npcs.length,543);
 for(const h of households){assert.equal(h.members.length,4);for(const n of h.members){assert.equal(householdFor(n.id),h);assert.equal(n.place,h.place);assert.deepEqual(npcAnchors(n).home,npcAnchors(h.members[0]).home);assert.equal(relationsFor(n).filter(r=>r.kind!=="Друг").length,3);const f=friendFor(n.id);if(f){assert.equal(friendFor(f.id),n);assert.notEqual(householdFor(f.id),h);}}}
 assert.equal(householdFor("whiterun-jarl"),null);
});
test("local family and friend meetings follow free time, old residents unchanged",()=>{
 const n=npcById("whiterun-population-00"),f=friendFor(n.id);
 assert.equal(npcMotion(n,19*H+59000).social,"family");assert.equal(npcMotion(n,21*H+59000).social,"friend");assert.equal(npcMotion(f,21*H+59000).social,"friend");
 assert.equal(npcMotion(n,12*H).social,undefined);
 assert.equal(npcMotion(n,23*H).visible,false);
 assert.equal(npcMotion(npcById("whiterun-jarl"),19*H).social,undefined);
});
test("household demand is bounded by occupied homes and does not apply to other shops",()=>{
 const home=householdsAt("whiterun"),present=home.flatMap(h=>h.members);
 assert.equal(home.length,5);assert.equal(householdDemand("whiterun",present,"market","bread"),2);
 assert.equal(householdDemand("whiterun",[],"market","bread"),0);assert.equal(householdDemand("whiterun",present,"inn","bread"),0);assert.equal(householdDemand("whiterun",present,"market","iron"),0);
 const t=19*H+59000,s=settlementSummary("whiterun",t);
 assert.equal(s.households,5);assert.equal(s.occupiedHomes,householdPresence("whiterun",npcsPresent("whiterun",t)).filter(h=>h.present>0).length);assert.ok(s.social>0);
 const warehouse=dailyWarehouse("whiterun",seedWarehouse("whiterun",10),11);assert.ok(Object.values(warehouse.counts).every(n=>n>=0));
});
test("family dialogue follows server transitions and no remote action is granted",()=>{
 const h=createHero("Путник",0),n=npcById("whiterun-population-00"),t=12*H;
 assert.ok(dialogueView(h,n).choices.some(c=>c.id==="family"));
 h.position={...npcMotion(n,t).position};act(h,{type:"npc-dialogue",npc:n.id,choice:"family"},t);
 assert.ok(dialogueView(h,n).line.includes(householdFor(n.id).name));
 assert.throws(()=>act(h,{type:"npc-dialogue",npc:"riften-population-00",choice:"family"},t));
});
test("household directory and family panel link to real members and shared home",()=>{
 const n=npcById("whiterun-population-00"),home=householdFor(n.id),btn=(label,key)=>label+":"+key;let html="";
 const ctx={now:()=>12*H,esc:String,btn,shell:(title,body)=>{html=title+body;},notify:()=>{throw Error("unexpected notification")}};
 householdDialog("households:whiterun",ctx);assert.ok(html.includes(home.id));
 householdDialog("household:"+home.id,ctx);assert.ok(html.includes("household-locate:"+home.id));for(const member of home.members)assert.ok(html.includes("npc-map:"+member.id));
 assert.ok(familyPanel(n,12*H,String,btn).includes(home.name));
});
