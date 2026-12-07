import test from "node:test";
import assert from "node:assert/strict";
import {legendReports,legendReportsAt,legendReportFor,knownLegendReports,reportLine} from "../public/dragonborn-reports.js";
import {legendJournal,legendLocalPanel} from "../public/ui/dragonborn-reports-view.js";
import {cities,location} from "../public/world.js";
import {caravans,scheduledCaravanPlan,CARAVAN_CYCLE} from "../public/caravans.js";
import {WORLD_DAY} from "../public/world-calendar.js";
import {npcById} from "../public/npcs.js";
import {npcMotion} from "../public/npc-movement.js";
import {createHero,act} from "../src/game.js";
const t=Date.UTC(2026,11,7);
test("eight distinct original reports are bounded and retain uncertainty",()=>{
 assert.equal(legendReports.length,8);assert.equal(new Set(legendReports.map(r=>r.id)).size,8);
 for(const r of legendReports){assert.ok(location(r.origin));assert.ok(r.text.length>50);}
 for(const c of cities){const list=legendReportsAt(c.id,t);assert.deepEqual(list,legendReportsAt(c.id,t));assert.equal(new Set(list.map(r=>r.id)).size,list.length);for(const r of list){assert.ok(r.arrived<=t);assert.ok(t-r.arrived<14*WORLD_DAY);assert.ok(reportLine(r).includes("не подтверждает личность"));}}
 assert.deepEqual(legendReportsAt("missing",t),[]);
});
test("existing caravans carry direct reports only after scheduled arrival",()=>{
 const c=caravans.find(c=>c.id==="forest"),p=scheduledCaravanPlan(c,t),arrival=p.start+p.arrive+CARAVAN_CYCLE;
 // Recompute actual cycle: the delay can differ between cycles.
 const next=scheduledCaravanPlan(c,arrival),a=next.start+next.arrive;
 const old=legendReportsAt(c.to,a-1).find(r=>r.id==="helgen"),fresh=legendReportsAt(c.to,a).find(r=>r.id==="helgen");
 assert.ok(fresh);assert.ok(fresh.arrived<=a);assert.ok(!old||old.arrived<a);assert.equal(fresh.channel,"caravan");assert.equal(fresh.carrier,c.name);assert.equal(fresh.arrived,a);
});
test("personal reports are learned only through local dialogue and survive serialization without duplicates",()=>{
 const n=npcById("whiterun-inn"),now=Math.floor(t/WORLD_DAY)*WORLD_DAY+12*60000+59000,m=npcMotion(n,now),h=createHero("Путник",0);
 assert.equal(knownLegendReports(h).length,0);
 h.position={...m.position};h.place=m.place;h.interior=m.interior?{building:m.interior.building,position:{...m.interior.position}}:null;
 const expected=legendReportFor(n,m.place,now);
 assert.throws(()=>act(h,{type:"npc-dialogue",npc:"riften-inn",choice:"dragonborn"},now));
 assert.equal(knownLegendReports(h).length,0);
 act(h,{type:"npc-dialogue",npc:n.id,choice:"dragonborn"},now);
 assert.equal(knownLegendReports(h)[0].id,expected.id);
 act(h,{type:"npc-dialogue",npc:n.id,choice:"back"},now);
 act(h,{type:"npc-dialogue",npc:n.id,choice:"dragonborn"},now);
 const restored=JSON.parse(JSON.stringify(h));assert.equal(knownLegendReports(restored).length,1);assert.equal(knownLegendReports(restored)[0].heard,now);
 assert.ok(legendJournal(restored,String).includes(expected.title));assert.ok(legendLocalPanel("whiterun",now,String).includes("Слухи о Драконорождённом"));
});
