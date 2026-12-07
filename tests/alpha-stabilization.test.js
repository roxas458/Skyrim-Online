import test from "node:test";
import assert from "node:assert/strict";
import {createHero,act} from "../src/game.js";
import {advanceHeroClock} from "../src/game/hero-clock.js";
import {vitalsAt} from "../public/character.js";
import {survivalAt} from "../public/survival.js";
import {createSnapshotGate} from "../public/net/client.js";
import {openDB} from "../src/sqlite.js";
import {roadEncounters,ENCOUNTER_WINDOW} from "../public/road-encounters.js";
import {sharedEncounterAction,roadEncounterSnapshot} from "../src/game/road-encounter-store.js";
import {ensureWarehouse} from "../src/game/market-store.js";
import {economyDay,stockKey} from "../public/economy.js";
import {coopAction,coopSnapshot} from "../src/game/coop-store.js";
const t=Math.floor(Date.UTC(2026,11,3)/ENCOUNTER_WINDOW)*ENCOUNTER_WINDOW+1000;
const read=(db,id)=>db.prepare("SELECT id,state,version,seen FROM users WHERE id=?").bind(id).first();
async function insert(db,h,seen=t){return db.prepare("INSERT INTO users(handle,salt,password,state,seen) VALUES(?,?,?,?,?) RETURNING id,state,version,seen").bind(h.name,"salt","test",JSON.stringify(h),seen).first();}
test("hero clock settles completed journeys once and computes survival against original journey",()=>{
 const h=createHero("Путник",0);act(h,{type:"survival-mode",enabled:true},t);act(h,{type:"travel",to:"riften"},t);
 const end=h.journey.end,expectedSurvival=survivalAt(h,end),expectedVitals=vitalsAt(h,end);
 const clock=advanceHeroClock(h,end,{persistVitals:false});
 assert.equal(clock.arrived,true);assert.equal(h.journey,null);assert.notDeepEqual(h.survival,expectedSurvival);clock.commit();
 assert.deepEqual(h.survival,expectedSurvival);assert.deepEqual(h.vitals,expectedVitals);
 const xp=h.xp,dist=h.statistics.distance;assert.equal(advanceHeroClock(h,end).arrived,false);assert.equal(h.xp,xp);assert.equal(h.statistics.distance,dist);
});
test("legacy heroes acquire missing clock fields without losing inventory or gold",()=>{
 const h=createHero("Старый герой",0);delete h.skills;delete h.vitals;h.gold=123;h.inventory.bread=5;
 advanceHeroClock(h,t);assert.equal(h.gold,123);assert.equal(h.inventory.bread,5);assert.equal(h.vitals.updatedAt,t);assert.equal(Object.keys(h.skills).length,18);
});
test("network gate rejects older cooperative and market revisions independently of packet time",()=>{
 const gate=createSnapshotGate(),packet=(now,coop,market,place="whiterun")=>({now,hero:{name:"Путник"},heroRevision:4,visitors:[],chat:[],coop:{me:1,revision:coop},market:{place,revision:market}});
 assert.equal(gate.accept(packet(100,5,8)),true);assert.equal(gate.accept(packet(101,4,9)),false);assert.equal(gate.accept(packet(102,6,7)),false);
 assert.equal(gate.accept(packet(103,6,9)),true);assert.equal(gate.accept(packet(104,6,0,"riften")),true);
 gate.reset();assert.equal(gate.accept(packet(105,0,0)),true);
});
test("a stale warehouse revision rejects the entire civic contribution and permits a fresh retry",async()=>{
 const db=openDB(":memory:");try{
 const e=roadEncounters(t).find(x=>x.shared),h=createHero("Путник",0);h.position={...e.position};h.inventory[e.item]=4;const a=await insert(db,h),key=stockKey("market",e.item);
 const initial=JSON.parse((await ensureWarehouse(db,e.region,economyDay(t))).state);
 let injected=false;const wrapped={prepare:db.prepare,batch:async writes=>{if(!injected){injected=true;await db.prepare("UPDATE market_warehouse SET revision=revision+1 WHERE place=?").bind(e.region).run();}return db.batch(writes);}};
 const cmd={type:"contribute",encounter:e.id};
 await assert.rejects(sharedEncounterAction(wrapped,a,cmd,t),x=>x.status===409);
 const unchanged=await read(db,a.id);assert.equal(unchanged.version,a.version);assert.equal(JSON.parse(unchanged.state).inventory[e.item],4);
 assert.equal((await roadEncounterSnapshot(db,a,t)).find(x=>x.id===e.id).count,0);
 const warehouse=()=>db.prepare("SELECT state FROM market_warehouse WHERE place=?").bind(e.region).first();
 assert.deepEqual(JSON.parse((await warehouse()).state),initial);
 await sharedEncounterAction(db,unchanged,cmd,t);assert.equal(JSON.parse((await warehouse()).state).counts[key],initial.counts[key]+e.quantity);
 }finally{db.close();}
});
test("trade advances both hero clocks, keeps an inactive sender's last seen and does not repeat settlement",async()=>{
 const db=openDB(":memory:");try{
 const a=createHero("Альвар",0),b=createHero("Бренна",0);
 a.inventory.bread=3;b.inventory.ingot=2;
 act(a,{type:"survival-mode",enabled:true},t-30000);act(b,{type:"survival-mode",enabled:true},t-30000);
 const ar=await insert(db,a,t-30000),br=await insert(db,b,t-30000);
 await coopAction(db,ar,{type:"trade-offer",target:br.id,give:"bread",giveQty:1,want:"ingot",wantQty:1},t);
 const offer=(await coopSnapshot(db,br,t)).trades[0],expectedA=survivalAt(a,t+1000),expectedB=survivalAt(b,t+1000);
 await coopAction(db,br,{type:"trade-accept",id:offer.id},t+1000);
 const afterA=await read(db,ar.id),afterB=await read(db,br.id);
 assert.deepEqual(JSON.parse(afterA.state).survival,expectedA);assert.deepEqual(JSON.parse(afterB.state).survival,expectedB);
 assert.equal(afterA.seen,ar.seen);assert.equal(afterB.seen,t+1000);
 assert.equal(JSON.parse(afterA.state).inventory.bread,2);assert.equal(JSON.parse(afterB.state).inventory.bread,1);
 assert.equal((await coopSnapshot(db,afterB,t+1000)).trades.length,0);
 }finally{db.close();}
});
