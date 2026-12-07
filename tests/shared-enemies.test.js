import test from "node:test";import assert from "node:assert/strict";
import {openDB} from "../src/sqlite.js";
import {createHero} from "../src/game.js";
import {currentEnemy,roomEnemyPopulation} from "../src/game/enemy-population.js";
import {sharedEnemyAction,sharedPopulationSnapshot} from "../src/game/enemy-encounter-store.js";
import {buildingById} from "../public/interiors.js";
import {ENEMY_CYCLE} from "../public/data/enemies.js";
const t=Math.floor(Date.UTC(2026,11,3)/ENEMY_CYCLE)*ENEMY_CYCLE+60000,room="dungeon:bleakfalls:0",m=roomEnemyPopulation(room,t).members[0],id=m.id;
const read=(db,id)=>db.prepare("SELECT id,state,version,seen FROM users WHERE id=?").bind(id).first();
async function insert(db,name){const h=createHero(name,0);h.position={...buildingById(room).door};h.interior={building:room,position:{...m.position},move:null};return db.prepare("INSERT INTO users(handle,salt,password,state,seen) VALUES(?,?,?,?,?) RETURNING id,state,version,seen").bind(name,"salt","test",JSON.stringify(h),t).first();}
const start={type:"combat-enemy-start",enemy:id},claim={type:"combat-shared-claim",enemy:id};
const state=async(db)=>JSON.parse((await db.prepare("SELECT state FROM enemy_encounter_world WHERE id=?").bind(id).first()).state);
test("two players share progress; stale concurrent rounds cannot duplicate rewards",async()=>{const db=openDB(":memory:");try{
 let a=await insert(db,"Альвар"),b=await insert(db,"Бренна"),c=await insert(db,"Селин");
 await sharedEnemyAction(db,a,start,t);a=await read(db,a.id);
 await sharedEnemyAction(db,b,start,t);b=await read(db,b.id);
 const before=await state(db);await sharedEnemyAction(db,a,{type:"combat-guard"},t);a=await read(db,a.id);
 assert.equal((await state(db)).points,before.points-2);
 const snap=await sharedPopulationSnapshot(db,JSON.parse(b.state),t,[],b.id);assert.equal(snap.active.points,before.points-2);assert.equal(snap.active.contributors,1);
 await assert.rejects(sharedEnemyAction(db,c,claim,t));
 // Set the final abstract score to a small value to exercise the completion transaction.
 const w=await state(db);w.points=2;await db.prepare("UPDATE enemy_encounter_world SET state=?,revision=revision+1 WHERE id=?").bind(JSON.stringify(w),id).run();
 const results=await Promise.allSettled([sharedEnemyAction(db,b,{type:"combat-guard"},t+1000),sharedEnemyAction(db,b,{type:"combat-guard"},t+1000)]);assert.equal(results.filter(x=>x.status==="fulfilled").length,1);
 assert.equal((await state(db)).points,0);b=await read(db,b.id);
 assert.equal(JSON.parse(b.state).combat.status,"won");
 await assert.rejects(sharedEnemyAction(db,c,claim,t+1000));await sharedEnemyAction(db,a,claim,t+1000);a=await read(db,a.id);
 assert.equal(JSON.parse(a.state).combat.status,"won");assert.equal((await state(db)).claimed.length,2);
 await assert.rejects(sharedEnemyAction(db,a,claim,t+2000));await assert.rejects(sharedEnemyAction(db,c,start,t+2000));
 }finally{db.close();}});
test("shared encounter snapshots omit participant IDs and expired entries",async()=>{const db=openDB(":memory:");try{let a=await insert(db,"Альвар");await sharedEnemyAction(db,a,start,t);a=await read(db,a.id);await sharedEnemyAction(db,a,{type:"combat-guard"},t);a=await read(db,a.id);const s=await sharedPopulationSnapshot(db,JSON.parse(a.state),t,[],a.id);assert.equal(s.active.contributed,true);assert.equal(typeof s.active.contributors,"number");assert.equal(typeof s.active.claimed,"boolean");assert.equal((await sharedPopulationSnapshot(db,JSON.parse(a.state),t+ENEMY_CYCLE,[],a.id)).active,null);await sharedEnemyAction(db,a,{type:"combat-leave"},t+ENEMY_CYCLE);assert.equal(JSON.parse((await read(db,a.id)).state).combat.status,"left");}finally{db.close();}});

import {createSnapshotGate} from "../public/net/client.js";
test("snapshot gate rejects delayed encounter progress even after moving out of view",()=>{
 const gate=createSnapshotGate();
 const packet=(now,revision,epoch=12)=>({now,visitors:[],chat:[],hero:{name:"Путник"},heroRevision:1,enemyPopulation:{epoch,nearby:revision===null?[]:[{members:[{id:"enemy:test",shared:revision===0?null:{revision}}]}],room:null,active:null}});
 assert.ok(gate.accept(packet(1,3)));assert.ok(gate.accept(packet(2,null)));assert.equal(gate.accept(packet(3,2)),false);assert.equal(gate.accept(packet(4,0)),false);assert.ok(gate.accept(packet(5,4)));assert.ok(gate.accept(packet(6,0,13)));gate.reset();assert.ok(gate.accept(packet(7,0,12)));
});
