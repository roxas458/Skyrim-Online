import test from "node:test";
import assert from "node:assert/strict";
import {communityPlaces,communityState,advanceCommunity,communityProfile} from "../public/community-economy.js";
import {developmentState,projectsFor,settlementIds} from "../public/development.js";
import {inhabitedLocations} from "../public/location-development.js";
import {WORLD_DAY,CALENDAR_EPOCH} from "../public/world-calendar.js";
import {openDB} from "../src/sqlite.js";
import {readDevelopment} from "../src/game/market-store.js";
import {settlementLife} from "../src/game/settlement-life.js";
test("all inhabited locations support community development without duplicate IDs",()=>{
 assert.equal(new Set(communityPlaces).size,communityPlaces.length);
 for(const p of inhabitedLocations){assert.ok(settlementIds.includes(p.id));assert.ok(communityProfile(p.id));assert.equal(projectsFor(p.id).length,3);}
});
test("village supply is deterministic, bounded, and advances only once per day",()=>{
 const place="riverwood",dev=developmentState(place),day=CALENDAR_EPOCH+1;
 let state=communityState();
 for(let i=0;i<10;i++){const next=advanceCommunity(place,state,day+i,18,dev);assert.deepEqual(next,advanceCommunity(place,state,day+i,18,dev));assert.deepEqual(next,advanceCommunity(place,next,day+i,18,dev));assert.ok(next.food>=0&&next.food<=500&&next.materials>=0&&next.materials<=500);state=next;}
 assert.equal(state.history.length,7);
});
test("village economy and server detail persist across days",async()=>{
 const db=openDB(":memory:");try{
 const t=CALENDAR_EPOCH*WORLD_DAY,place="riverwood";
 const first=await readDevelopment(db,place,t);assert.equal(first.state.community.lastDay,null);
 const next=await readDevelopment(db,place,t+WORLD_DAY);assert.equal(next.state.community.lastDay,CALENDAR_EPOCH+1);
 assert.deepEqual(next,await readDevelopment(db,place,t+WORLD_DAY));
 const detail=await settlementLife(db,place,t+WORLD_DAY);assert.deepEqual(detail.community,next.state.community);assert.equal(detail.summary.name,detail.name);assert.equal(await settlementLife(db,"unknown",t),null);
 }finally{db.close();}
});
