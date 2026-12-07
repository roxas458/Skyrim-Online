import test from "node:test";import assert from "node:assert/strict";
import {createHero,act,arrive} from "../src/game.js";
import {statisticsFor,traveledDistance} from "../public/player-statistics.js";
import {recordOnline} from "../src/game/statistics.js";
import {distance,worldPosition,location} from "../public/world.js";
import {activeEvents,EVENT_EPOCH} from "../public/world-events.js";
import {WORLD_DAY} from "../public/world-calendar.js";
test("movement counters settle actual legs exactly once, including stop and redirection",()=>{
 const h=createHero("Путник",0),t=720000,origin={...h.position};
 act(h,{type:"walk",point:{x:60,y:60}},t);const mid=t+3000,p=worldPosition(h,mid);
 assert.ok(Math.abs(traveledDistance(h,mid)-distance(origin,p))<1e-8);
 act(h,{type:"walk",point:{x:61,y:61}},mid);const end=h.journey.end,expected=distance(origin,p)+distance(p,h.journey.target);
 arrive(h,end);assert.ok(Math.abs(statisticsFor(h).distance-expected)<1e-8);assert.equal(statisticsFor(h).journeys,2);
 arrive(h,end+1);assert.equal(statisticsFor(h).distance,expected);
});
test("trade and gathering counters count successful units; old saves have safe defaults",()=>{
 const h=createHero("Путник",0);delete h.statistics;const t=720000;
 act(h,{type:"gather"},t);assert.equal(statisticsFor(h).gathered,1);
 act(h,{type:"buy",item:"bread"},t);assert.equal(statisticsFor(h).bought,1);
 act(h,{type:"sell",item:"bread"},t);assert.equal(statisticsFor(h).sold,1);
 recordOnline(h,t,t+15000);recordOnline(h,t,t+90000);assert.equal(statisticsFor(h).onlineMs,15000);
 assert.deepEqual(statisticsFor(JSON.parse(JSON.stringify(h))),statisticsFor(h));
});
test("expired tasks enter bounded archive and completed event count survives pruning",()=>{
 const h=createHero("Путник",0),t=(EVENT_EPOCH+4)*WORLD_DAY+720000,e=activeEvents(t)[0];
 h.position={x:location(e.place).x,y:location(e.place).y};act(h,{type:"event-accept",event:e.id},t);h.inventory[e.item]=e.quantity;act(h,{type:"event-deliver",event:e.id},t);
 assert.equal(statisticsFor(h).eventsDone,1);
 const later=t+4*WORLD_DAY,e2=activeEvents(later)[0];h.position={x:location(e2.place).x,y:location(e2.place).y};act(h,{type:"event-accept",event:e2.id},later);
 assert.ok(h.eventArchive.some(a=>a.id===e.id&&a.status==="done"));assert.equal(statisticsFor(h).eventsDone,1);
});
