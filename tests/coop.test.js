import test from "node:test";
import assert from "node:assert/strict";
import {openDB} from "../src/sqlite.js";
import {api,snapshot} from "../src/api.js";
import {city,pointOf} from "../public/world.js";
import {dungeonById} from "../public/dungeons.js";
import {coopMarkup} from "../public/ui/coop-view.js";
const req=(path,cookie="",body)=>new Request("http://localhost/api/"+path,{headers:{cookie,"content-type":"application/json"},...(body===undefined?{}:{method:"POST",body:JSON.stringify(body)})});
async function register(db,name){const res=await api(req("register","",{name,race:0,password:"local-test-password"}),db);assert.equal(res.status,200);return res.headers.get("set-cookie").split(";")[0];}
const get=(db,c)=>snapshot(req("world",c),db);
const send=(db,c,a)=>api(req("coop",c,a),db);
async function ok(db,c,a){const r=await send(db,c,a);assert.equal(r.status,200,JSON.stringify(await r.json()));}
async function fail(db,c,a){const r=await send(db,c,a);assert.ok(r.status>=400&&r.status<500,JSON.stringify(await r.json()));}
async function fixture(db,name,patch){const row=await db.prepare("SELECT id,state FROM users WHERE handle=?").bind(name.toLowerCase()).first();const h=JSON.parse(row.state);patch(h);await db.prepare("UPDATE users SET state=?,version=version+1 WHERE id=?").bind(JSON.stringify(h),row.id).run();}
async function group(db,a,b){const bid=(await get(db,b)).coop.me;await ok(db,a,{type:"party-create"});await ok(db,a,{type:"party-invite",target:bid});const invite=(await get(db,b)).coop.invites.find(i=>i.kind==="party");await ok(db,b,{type:"invite-accept",id:invite.id});}
test("friendship and invitations require recipient acceptance; outsiders receive no private party state",async()=>{const db=openDB(":memory:");try{const a=await register(db,"Альвар"),b=await register(db,"Бренна"),c=await register(db,"Селин"),bid=(await get(db,b)).coop.me;await ok(db,a,{type:"friend-invite",target:bid});const i=(await get(db,b)).coop.invites[0];assert.equal((await get(db,c)).coop.invites.length,0);await fail(db,a,{type:"invite-accept",id:i.id});await fail(db,c,{type:"invite-accept",id:i.id});await ok(db,b,{type:"invite-accept",id:i.id});assert.equal((await get(db,a)).coop.friends.length,1);await ok(db,a,{type:"friend-remove",target:bid});assert.equal((await get(db,b)).coop.friends.length,0);await group(db,a,b);await ok(db,a,{type:"party-chat",phrase:0});assert.equal((await get(db,b)).coop.party.chat.length,1);assert.equal((await get(db,c)).coop.party,null);await fail(db,c,{type:"party-chat",phrase:0});await fail(db,b,{type:"party-kick",target:(await get(db,a)).coop.me});await ok(db,a,{type:"party-leave"});assert.equal((await get(db,b)).coop.party.leader,bid);assert.equal((await get(db,"")).coop,null);}finally{db.close();}});
test("exchange requires consent and commits both inventories exactly once under contention",async()=>{const db=openDB(":memory:");try{const a=await register(db,"Альвар"),b=await register(db,"Бренна"),bid=(await get(db,b)).coop.me;await fixture(db,"Альвар",h=>h.inventory.bread=3);await fixture(db,"Бренна",h=>h.inventory.ingot=2);await ok(db,a,{type:"trade-offer",target:bid,give:"bread",giveQty:2,want:"ingot",wantQty:1});const id=(await get(db,b)).coop.trades[0].id;await fail(db,a,{type:"trade-accept",id});const results=await Promise.all([send(db,b,{type:"trade-accept",id}),send(db,b,{type:"trade-accept",id})]);assert.equal(results.filter(r=>r.status===200).length,1);const ah=(await get(db,a)).hero,bh=(await get(db,b)).hero;assert.equal(ah.inventory.bread,1);assert.equal(ah.inventory.ingot,1);assert.equal(bh.inventory.bread,2);assert.equal(bh.inventory.ingot,1);assert.equal((await get(db,b)).coop.trades.length,0);}finally{db.close();}});
test("trade rejects insufficient, protected or distant inventory without partial transfer",async()=>{const db=openDB(":memory:");try{const a=await register(db,"Альвар"),b=await register(db,"Бренна"),bid=(await get(db,b)).coop.me;await fixture(db,"Альвар",h=>{h.inventory.bread=3;h.inventory.ironArmor=1;h.gearCraft.ironArmor={rank:1,enchantment:null};});await fixture(db,"Бренна",h=>h.inventory.ingot=2);await fail(db,a,{type:"trade-offer",target:bid,give:"ironArmor",giveQty:1,want:"ingot",wantQty:1});await ok(db,a,{type:"trade-offer",target:bid,give:"bread",giveQty:2,want:"ingot",wantQty:2});const id=(await get(db,b)).coop.trades[0].id;await fixture(db,"Бренна",h=>{h.inventory.ingot=1;});await fail(db,b,{type:"trade-accept",id});assert.equal((await get(db,a)).hero.inventory.bread,3);await fixture(db,"Бренна",h=>{h.inventory.ingot=2;h.position=pointOf(city("riften"));h.place="riften";});await fail(db,b,{type:"trade-accept",id});assert.equal((await get(db,b)).hero.inventory.ingot,2);}finally{db.close();}});
test("shared dungeon quest needs two verified personal marks and each reward is one-time",async()=>{const db=openDB(":memory:");try{const a=await register(db,"Альвар"),b=await register(db,"Бренна"),c=await register(db,"Селин");await group(db,a,b);await fail(db,b,{type:"quest-start",dungeon:"bleakfalls"});await ok(db,a,{type:"quest-start",dungeon:"bleakfalls"});await fail(db,a,{type:"quest-mark"});const d=dungeonById("bleakfalls"),room=d.floors[0];for(const name of ["Альвар","Бренна"])await fixture(db,name,h=>{h.interior={building:room.id,position:{x:50,y:85},move:null};h.position=room.door;h.dungeonProgress[room.id]={solved:true,step:3,read:true,claimed:false};});await ok(db,a,{type:"quest-mark"});await fail(db,a,{type:"quest-claim"});await ok(db,b,{type:"quest-mark"});await fail(db,c,{type:"quest-claim"});await ok(db,a,{type:"quest-claim"});await ok(db,b,{type:"quest-claim"});await fail(db,b,{type:"quest-claim"});const snap=await get(db,a);assert.equal(snap.hero.gold,40);assert.deepEqual(snap.hero.coopRewards,["bleakfalls"]);assert.equal(snap.coop.party.quest.claimed.length,2);assert.ok(coopMarkup(snap.hero,snap.coop,snap.visitors,snap.now,String,(n,k)=>n+":"+k).includes("Групповой чат"));}finally{db.close();}});

test("readiness and rally are private to the party, leader transfer preserves its quest",async()=>{
 const db=openDB(":memory:");try{
 const a=await register(db,"Альвар"),b=await register(db,"Бренна"),c=await register(db,"Селин");await group(db,a,b);
 const aid=(await get(db,a)).coop.me,bid=(await get(db,b)).coop.me;
 await fail(db,b,{type:"ready-start"});await ok(db,a,{type:"ready-start"});
 const ready=(await get(db,b)).coop.party.readyCheck;assert.equal(ready.answers[aid],true);
 await fail(db,c,{type:"ready-answer",id:ready.id,ready:true});await fail(db,b,{type:"ready-answer",id:"fake",ready:true});
 await ok(db,b,{type:"ready-answer",id:ready.id,ready:true});assert.equal((await get(db,a)).coop.party.readyCheck.answers[bid],true);
 await fail(db,b,{type:"rally-set",place:"whiterun"});await ok(db,a,{type:"rally-set",place:"whiterun"});
 await ok(db,a,{type:"quest-start",dungeon:"bleakfalls",mode:"expedition"});
 const quest=(await get(db,a)).coop.party.quest.id;
 await ok(db,a,{type:"party-lead",target:bid});const p=(await get(db,b)).coop.party;
 assert.equal(p.leader,bid);assert.equal(p.rally.place,"whiterun");assert.equal(p.quest.id,quest);assert.equal(p.readyCheck,null);
 assert.equal((await get(db,c)).coop.party,null);await fail(db,a,{type:"rally-clear"});await ok(db,b,{type:"rally-clear"});
 }finally{db.close();}
});
test("expedition validates each floor and awards each fully participating hero once",async()=>{
 const db=openDB(":memory:");try{
 const a=await register(db,"Альвар"),b=await register(db,"Бренна");await group(db,a,b);
 await ok(db,a,{type:"quest-start",dungeon:"bleakfalls",mode:"expedition"});await fail(db,a,{type:"quest-claim"});
 const d=dungeonById("bleakfalls");
 for(const room of d.floors){
  for(const name of ["Альвар","Бренна"])await fixture(db,name,h=>{h.interior={building:room.id,position:{x:50,y:85},move:null};h.position=room.door;h.dungeonProgress[room.id]={solved:true,step:3,read:true,claimed:false};});
  await ok(db,a,{type:"quest-mark"});await fail(db,a,{type:"quest-mark"});await fail(db,a,{type:"quest-claim"});await ok(db,b,{type:"quest-mark"});
 }
 await ok(db,a,{type:"quest-claim"});await ok(db,b,{type:"quest-claim"});await fail(db,b,{type:"quest-claim"});
 const snap=await get(db,a);assert.equal(snap.hero.gold,70);assert.ok(snap.hero.coopRewards.includes("expedition:bleakfalls"));assert.equal(snap.coop.party.quest.claimed.length,2);
 assert.ok(coopMarkup(snap.hero,snap.coop,snap.visitors,snap.now,String,(n,k)=>n+":"+k).includes("Групповая экспедиция"));
 }finally{db.close();}
});
