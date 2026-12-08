import test from "node:test";
import assert from "node:assert/strict";
import {createSnapshotGate} from "../public/net/client.js";
import {createHero,act} from "../src/game.js";
import {settleInterior} from "../src/game/interiors.js";
import {buildingById,interiorPosition} from "../public/interiors.js";
import {openDB} from "../src/sqlite.js";
import {api,snapshot} from "../src/api.js";

const packet=(now,heroRevision,name="Путник")=>({now,heroRevision,hero:name?{name}:null,visitors:[],chat:[]});
test("late snapshots and previous session responses cannot roll back the client",()=>{
 const gate=createSnapshotGate(),old=gate.token();
 assert.ok(gate.accept(packet(100,3),old));
 assert.equal(gate.accept(packet(99,4),old),false);
 assert.equal(gate.accept(packet(101,2),old),false);
 assert.ok(gate.accept(packet(102,4),old));
 gate.reset();
 assert.equal(gate.accept(packet(103,5),old),false);
 assert.ok(gate.accept(packet(103,null,null)));
});
test("completed indoor movement is persisted exactly once at the destination",()=>{
 const h=createHero("Путник",0),b=buildingById("whiterun-home"),now=Date.now();
 h.properties.whiterun={chest:{}};
 h.position={...b.door};act(h,{type:"interior-enter",building:b.id},now);
 act(h,{type:"interior-approach",object:"chest"},now);
 const end=h.interior.move.end,p=interiorPosition(h,end);
 assert.equal(settleInterior(h,end-1),false);
 assert.equal(settleInterior(h,end),true);
 assert.equal(h.interior.move,null);
 assert.deepEqual(interiorPosition(JSON.parse(JSON.stringify(h)),end+10000),p);
 assert.equal(settleInterior(h,end+10000),false);
});
const req=(path,cookie="",body)=>new Request("http://localhost/api/"+path,{headers:{cookie,"content-type":"application/json"},...(body===undefined?{}:{method:"POST",body:JSON.stringify(body)})});
async function register(db,name){
 const res=await api(req("register","",{name,race:0,password:"local-test-password"}),db);
 assert.equal(res.status,200);return res.headers.get("set-cookie").split(";")[0];
}
test("private rooms stay private and malformed actions are rejected",async()=>{
 const db=openDB(":memory:");
 try{
  const owner=await register(db,"Владелец"),guest=await register(db,"Гость");
  const h=createHero("Владелец",0),b=buildingById("whiterun-home");
  h.properties.whiterun={chest:{}};h.position={...b.door};act(h,{type:"interior-enter",building:b.id},Date.now());
  await db.prepare("UPDATE users SET state=? WHERE handle=?").bind(JSON.stringify(h),"владелец").run();
  const a=await snapshot(req("world",owner),db),g=await snapshot(req("world",guest),db);
  assert.equal(a.hero.interior.building,b.id);
  assert.ok(a.visitors.some(v=>v.name==="Владелец"));
  assert.ok(!g.visitors.some(v=>v.name==="Владелец"));
  assert.equal((await api(req("action",guest,{type:7}),db)).status,400);
  assert.ok(Number.isInteger(g.heroRevision));
 }finally{db.close();}
});
test("snapshot save conflicts stop after four attempts",async()=>{
 const db=openDB(":memory:");
 try{
  const cookie=await register(db,"Путник");
  await db.prepare("UPDATE users SET seen=?").bind(Date.now()-60000).run();
  let attempts=0;
  const contested={prepare(sql){
    if(sql.startsWith("UPDATE users SET state="))return {bind(){return {async run(){attempts++;return {meta:{changes:0}};}};}};
    return db.prepare(sql);
  }};
  await assert.rejects(snapshot(req("world",cookie),contested),e=>e.status===409);
  assert.equal(attempts,4);
 }finally{db.close();}
});
