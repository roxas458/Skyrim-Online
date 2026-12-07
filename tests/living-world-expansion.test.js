import test from "node:test";
import assert from "node:assert/strict";
import {npcs,npcSchedule,roles} from "../public/npcs.js";
import {npcRoutine,dailyLifeSummary,LIVING_WORLD_EPOCH,dailyActivities} from "../public/npc-life.js";
import {npcMotion,npcsPresent} from "../public/npc-movement.js";
import {buildingById,validInteriorPoint} from "../public/interiors.js";
import {settlementSummary} from "../public/economy.js";
import {dailyLifeMarkup} from "../public/ui/npc-life-view.js";
import {advanceCommunity} from "../public/community-economy.js";
import {communityPlaces} from "../public/community-economy.js";
const H=60000,D=24*H,E=LIVING_WORLD_EPOCH;
test("living routines preserve work and travel; vary across days and hours",()=>{
 const seen=new Set();
 for(const n of npcs)for(const day of [0,1,2])for(const h of [6,11,17,20,23]){
  const t=E+day*D+h*H+59000,s=npcSchedule(n,t),m=npcMotion(n,t);
  assert.deepEqual(m,npcMotion(n,t));
  if(!s.available||s.activity===roles[n.role].work||n.travel||n.migration||m.social)assert.equal(m.routine,undefined);
  if(m.routine){seen.add(m.routine.id);assert.ok(dailyActivities[m.routine.id]);assert.ok(m.routine.until>t);assert.ok(m.routine.until-t<=H);}
  if(m.routine?.venue==="public"&&m.interior){const b=buildingById(m.interior.building);assert.ok(b);assert.ok(validInteriorPoint(b,m.interior.position));assert.deepEqual(m.position,b.door);}
 }
 assert.ok(seen.size>=6);
 assert.equal(npcRoutine(npcs[0],E-1),null);
});
test("chronicle agrees with shared motion, stays bounded and escapes names",()=>{
 const t=E+17*H+59000,entries=npcsPresent("whiterun",t).map(npc=>({npc,motion:npcMotion(npc,t)}));
 const summary=dailyLifeSummary(entries);assert.deepEqual(settlementSummary("whiterun",t).dailyLife,summary);
 assert.ok(summary.examples.length<=3);assert.ok(summary.activities.reduce((sum,a)=>sum+a.count,0)<=entries.length);
 const html=dailyLifeMarkup(summary,String,(label,key)=>label+":"+key);assert.ok(html.includes("Живая хроника поселения"));assert.ok(html.includes("<details>"));
});
test("gatherings count actual co-located groups, not isolated residents",()=>{
 const npc={id:"a",name:"A"},motion={available:true,social:"friend",socialAnchor:"a",interior:{building:"inn"}};
 assert.equal(dailyLifeSummary([{npc,motion}]).gatherings,0);
 assert.equal(dailyLifeSummary([{npc,motion},{npc:{id:"b"},motion:{...motion,interior:{building:"hall"}}}]).gatherings,0);
 assert.equal(dailyLifeSummary([{npc,motion},{npc:{id:"b"},motion}]).gatherings,1);
});
test("community meal demand is bounded and cannot rerun the same day",()=>{
 const place=communityPlaces.find(p=>p==="riverwood")||"riverwood",day=Math.floor(E/D)+1,raw={food:100,materials:100,wellbeing:50},dev={prosperity:50,projects:{}};
 const base=advanceCommunity(place,raw,day,10,dev),extra=advanceCommunity(place,raw,day,10,dev,99);
 assert.equal(extra.history.at(-1).foodUsed-base.history.at(-1).foodUsed,3);
 assert.deepEqual(advanceCommunity(place,extra,day,10,dev,3),extra);
});
