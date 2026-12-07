import test from "node:test";
import assert from "node:assert/strict";
import {createSnapshotEncoder,createSnapshotDecoder,KEYFRAME_INTERVAL,SNAPSHOT_PROTOCOL} from "../public/net/snapshot-protocol.js";
import {createSnapshotGate} from "../public/net/client.js";
const frame=(now=1000)=>({hero:{name:"Альва",inventory:Object.fromEntries(Array.from({length:200},(_,i)=>["item"+i,i]))},heroRevision:1,visitors:[{name:"Альва"},{name:"Бренна"}],chat:[],coop:{me:1,revision:1},civilWar:{revision:1},roadEncounters:[],enemyPopulation:{epoch:1,nearby:[]},now,wildlife:{nearby:[],encounter:null},calendar:{hour:12},climate:{hour:12},market:{place:"whiterun",revision:1,deltas:{}}});
test("full and delta frames reproduce the authoritative snapshot and bound keyframes",t=>{
 const e=createSnapshotEncoder(),d=createSnapshotDecoder();let fullBytes=0,wireBytes=0,fullCount=0;
 for(let i=0;i<30;i++){
  const s=frame(1000+i*2500);if(i>=9)s.heroRevision=2;if(i>=15)s.market.revision=2;
  const wire=e.encode(s),p=JSON.parse(wire);fullBytes+=Buffer.byteLength(JSON.stringify(s));wireBytes+=Buffer.byteLength(wire);if(p.kind==="full")fullCount++;
  assert.equal(p.protocol,SNAPSHOT_PROTOCOL);assert.equal(p.seq,i+1);assert.deepEqual(d.decode(p),s);
 }
 assert.ok(fullCount>=Math.ceil(30/KEYFRAME_INTERVAL));assert.ok(wireBytes<fullBytes);
 t.diagnostic("NETWORK sample bytes "+fullBytes+" -> "+wireBytes+"; full frames "+fullCount+"/30");
});
test("decoder rejects missed, repeated and invalid updates without corrupting baseline",()=>{
 const e=createSnapshotEncoder(),d=createSnapshotDecoder(),a=JSON.parse(e.encode(frame())),b=JSON.parse(e.encode(frame(2000))),c=JSON.parse(e.encode(frame(3000)));
 assert.throws(()=>d.decode(b),/baseline/);d.decode(a);
 assert.throws(()=>d.decode(c),/baseline/);assert.throws(()=>d.decode({...b,patch:{...b.patch,unknown:1}}),/baseline/);
 const visible=d.decode(b);visible.hero.inventory.item1=-99;assert.deepEqual(d.decode(c),frame(3000));assert.throws(()=>d.decode(c),/sequence/);
 d.reset();e.reset();assert.deepEqual(d.decode(JSON.parse(e.encode(frame(4000)))),frame(4000));
});
test("identity changes, null sections and legacy snapshots remain isolated",()=>{
 const e=createSnapshotEncoder(),d=createSnapshotDecoder(),s=frame();d.decode(JSON.parse(e.encode(s)));
 const other={...frame(2000),hero:{name:"Бренна"},coop:{me:2,revision:0},market:null},p=JSON.parse(e.encode(other));assert.equal(p.kind,"full");assert.deepEqual(d.decode(p),other);
 const anon={...frame(3000),hero:null,heroRevision:null,coop:null,market:null};assert.equal(JSON.parse(e.encode(anon)).kind,"full");
 assert.deepEqual(createSnapshotDecoder().decode(anon),anon);
 const second=createSnapshotEncoder();assert.equal(JSON.parse(second.encode(other)).seq,1);
});
test("transport baseline can advance even when HTTP revision gate rejects an older snapshot",()=>{
 const e=createSnapshotEncoder(),d=createSnapshotDecoder(),gate=createSnapshotGate(),a=frame(1000),b=frame(2000),c=frame(3000);
 b.heroRevision=2;c.heroRevision=3;
 assert.ok(gate.accept(d.decode(JSON.parse(e.encode(a)))));
 assert.ok(gate.accept({...b,now:2500}));
 assert.equal(gate.accept(d.decode(JSON.parse(e.encode(b)))),false);
 assert.ok(gate.accept(d.decode(JSON.parse(e.encode(c)))));
});
