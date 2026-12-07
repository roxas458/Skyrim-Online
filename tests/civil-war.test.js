import test from "node:test";
import assert from "node:assert/strict";
import {seedCivilWar,warTotals,applyWarInfluence,advanceCivilWarState,holdControl,WAR_MISSIONS,warSide,warRank} from "../public/civil-war.js";
import {openDB} from "../src/sqlite.js";
import {api,snapshot} from "../src/api.js";
import {readDevelopment} from "../src/game/market-store.js";
import {calendarAt} from "../public/world-calendar.js";
import {civilWarMarkup} from "../public/ui/civil-war-view.js";
test("nine holds begin 4-4-1, bounded influence and sustained majority produce reconstruction",()=>{
 const s=seedCivilWar(100);assert.deepEqual(warTotals(s),{legion:4,stormcloaks:4,neutral:1});
 for(const id of ["riften","dawnstar","whiterun"]){for(let i=0;i<30;i++)applyWarInfluence(s,id,"legion",WAR_MISSIONS.petition);assert.equal(s.holds[id].score,100);assert.equal(holdControl(s.holds[id].score),"legion");}
 const next=advanceCivilWarState(s,103);assert.equal(next.phase,"reconstruction");assert.equal(next.winner,"legion");
 const score=next.holds.riften.score;applyWarInfluence(next,"riften","stormcloaks",WAR_MISSIONS.petition);assert.equal(next.holds.riften.score,score);
 assert.equal(advanceCivilWarState(next,104).holds.riften.score,score);assert.equal(warSide({faction:"Братья Бури"}),"stormcloaks");assert.equal(warRank(120),"Хранитель владений");
});
const req=(path,cookie="",body)=>new Request("http://localhost/api/"+path,{headers:{cookie,"content-type":"application/json"},...(body===undefined?{}:{method:"POST",body:JSON.stringify(body)})});
test("shared war mission checks location, consumes supplies once, updates treasury and public state",async()=>{
 const db=openDB(":memory:");try{
 const reg=await api(req("register","",{name:"Альвар",race:0,password:"local-test-password"}),db);assert.equal(reg.status,200);const cookie=reg.headers.get("set-cookie").split(";")[0];
 const row=await db.prepare("SELECT id,state FROM users WHERE handle=?").bind("альвар").first(),hero=JSON.parse(row.state);hero.inventory.bread=3;
 await db.prepare("UPDATE users SET state=?,version=version+1 WHERE id=?").bind(JSON.stringify(hero),row.id).run();
 const now=Date.now(),before=await readDevelopment(db,"whiterun",now);
 const wrong=await api(req("civil-war",cookie,{type:"mission",hold:"riften",mission:"relief"}),db);assert.equal(wrong.status,409);
 const denied=await api(req("civil-war",cookie,{type:"mission",hold:"whiterun",mission:"petition"}),db);assert.equal(denied.status,409);
 const act={type:"mission",hold:"whiterun",mission:"relief"};const results=await Promise.all([api(req("civil-war",cookie,act),db),api(req("civil-war",cookie,act),db)]);assert.equal(results.filter(r=>r.status===200).length,1);
 const snap=await snapshot(req("world",cookie),db);assert.equal(snap.hero.inventory.bread,0);assert.equal(snap.hero.civilWar.done.length,1);assert.equal(snap.civilWar.holds.whiterun.relief,1);
 assert.equal((await readDevelopment(db,"whiterun",Date.now())).state.treasury,before.state.treasury+12);
 const publicState=await (await api(req("civil-war"),db)).json();assert.deepEqual(publicState.holds,snap.civilWar.holds);assert.ok(!Object.hasOwn(publicState,"hero"));
 assert.ok(civilWarMarkup(snap.hero,snap.civilWar,"whiterun",snap.now,String,(n,k)=>n+":"+k).includes("Гражданская война"));
 }finally{db.close();}
});
