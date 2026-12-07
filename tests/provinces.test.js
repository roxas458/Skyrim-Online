import test from "node:test";
import assert from "node:assert/strict";
import {seedCivilWar,applyWarInfluence,WAR_MISSIONS,warMissionReason,provinceHold} from "../public/civil-war.js";
import {provinceCondition,provinceSettlements,provinceDialogue,applyProvinceEconomy} from "../public/provinces.js";
import {seedWarehouse} from "../public/warehouse.js";
import {location,pointOf,cities} from "../public/world.js";
import {settlementIds} from "../public/development.js";
import {npcById} from "../public/npcs.js";
import {openDB} from "../src/sqlite.js";
import {api,snapshot} from "../src/api.js";
import {readDevelopment} from "../src/game/market-store.js";
import {calendarAt} from "../public/world-calendar.js";
import {provinceLocalMarkup} from "../public/ui/province-view.js";
test("all settlements resolve to a province; local news changes with state",()=>{
 const s=seedCivilWar(100);
 assert.deepEqual(cities.flatMap(c=>provinceSettlements(c.id).map(x=>x.id)).sort(),[...settlementIds].sort());
 assert.equal(new Set(cities.flatMap(c=>provinceCondition(s,c.id).contacts.map(x=>x.id))).size,18);
 const n=npcById("whiterun-merchant"),m={place:"whiterun"};
 assert.equal(provinceCondition(s,"riverwood").status,"neutral");
 const first=provinceDialogue(s,n,m);s.holds.whiterun.stability=30;assert.equal(provinceCondition(s,"riverwood").status,"hardship");assert.notEqual(provinceDialogue(s,n,m),first);
 s.holds.whiterun.stability=75;for(let i=0;i<3;i++)applyWarInfluence(s,"whiterun","legion",WAR_MISSIONS.petition);assert.equal(provinceCondition(s,"riverwood").status,"transition");
 s.phase="reconstruction";s.winner="legion";assert.equal(provinceCondition(s,"riverwood").status,"recovery");
});
test("daily province effects are bounded and apply only to matching day",()=>{
 const s=seedCivilWar(100),w=seedWarehouse("riverwood",100);s.holds.whiterun.stability=30;
 const out=applyProvinceEconomy("riverwood",w,s,100);assert.equal(out.development.treasury,w.development.treasury-6);assert.equal(out.development.prosperity,w.development.prosperity-2);assert.equal(out.development.community.wellbeing,w.development.community.wellbeing-2);assert.equal(applyProvinceEconomy("riverwood",w,s,99),w);
 s.phase="reconstruction";s.holds.whiterun.stability=90;const recovered=applyProvinceEconomy("riverwood",w,s,100);assert.equal(recovered.development.treasury,w.development.treasury+4);
});
const req=(path,cookie="",body)=>new Request("http://localhost/api/"+path,{headers:{cookie,"content-type":"application/json"},...(body===undefined?{}:{method:"POST",body:JSON.stringify(body)})});
test("village aid updates actual local warehouse and consumes supplies only once",async()=>{
 const db=openDB(":memory:");try{
 const reg=await api(req("register","",{name:"Альвар",race:0,password:"local-test-password"}),db);assert.equal(reg.status,200);const cookie=reg.headers.get("set-cookie").split(";")[0];
 const row=await db.prepare("SELECT id,state FROM users WHERE handle=?").bind("альвар").first(),h=JSON.parse(row.state);h.position=pointOf(location("riverwood"));h.place="riverwood";h.inventory.bread=3;
 await db.prepare("UPDATE users SET state=?,version=version+1 WHERE id=?").bind(JSON.stringify(h),row.id).run();
 const now=Date.now(),before=await readDevelopment(db,"riverwood",now);
 const invalid=await api(req("civil-war",cookie,{type:"mission",hold:"riften",place:"riverwood",mission:"relief"}),db);assert.equal(invalid.status,409);
 const a={type:"mission",hold:"whiterun",place:"riverwood",mission:"relief"};
 const result=await api(req("civil-war",cookie,a),db);assert.equal(result.status,200,JSON.stringify(await result.json()));
 assert.equal((await api(req("civil-war",cookie,a),db)).status,409);
 const after=await readDevelopment(db,"riverwood",Date.now());assert.equal(after.state.treasury,before.state.treasury+12);assert.equal(after.state.community.food,before.state.community.food+6);
 const snap=await snapshot(req("world",cookie),db);assert.equal(snap.hero.inventory.bread,0);assert.deepEqual(snap.hero.civilWar.done,["whiterun"]);assert.equal(snap.civilWar.holds.whiterun.relief,1);
 assert.ok(provinceLocalMarkup(snap.hero,snap.civilWar,"riverwood",snap.now,String,(n,k)=>n+":"+k).includes("Ривервуд"));
 }finally{db.close();}
});
