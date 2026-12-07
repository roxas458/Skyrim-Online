import test from "node:test";
import assert from "node:assert/strict";
import {commanders,commandersFor,audienceReason,audienceReply,factionPresence,civicVoice} from "../public/war-immersion.js";
import {commandPanel,audienceMarkup,factionMarkup} from "../public/ui/war-immersion-view.js";
import {seedCivilWar} from "../public/civil-war.js";
import {createHero} from "../src/game.js";
import {buildingById,objectsFor,objectApproach} from "../public/interiors.js";
import {city,pointOf} from "../public/world.js";
import {openDB} from "../src/sqlite.js";
import {api} from "../src/api.js";
const t=Date.UTC(2026,11,7),esc=String,btn=(n,k)=>n+":"+k;
function atDesk(h,side){const b=buildingById("guild-"+side),o=objectsFor(b).find(o=>o.id==="guild-desk");h.place=b.place;h.position=pointOf(city(b.place));h.journey=null;h.interior={building:b.id,position:objectApproach(b,o,{x:50,y:85})};return h;}
test("four distinct commanders use existing headquarters and original topics",()=>{
 const h=createHero("Путник",0),s=seedCivilWar(100);
 assert.equal(commanders.length,4);assert.equal(new Set(commanders.map(c=>c.id)).size,4);
 for(const side of ["legion","stormcloaks"]){assert.equal(commandersFor(side).length,2);atDesk(h,side);
 for(const c of commandersFor(side)){assert.equal(audienceReason(h,c.id,"values",t),null);assert.ok(audienceReply(h,s,c.id,"values",t).line);assert.ok(audienceReply(h,s,c.id,"campaign",t).line);}
 assert.ok(commandPanel(side,true,esc,btn).includes("war-audience:"));assert.ok(!commandPanel(side,false,esc,btn).includes("war-audience:"));}
 assert.equal(audienceReply(h,s,"tullius","values",t),null);assert.equal(audienceReply(h,s,"galmar","bad",t),null);
 assert.notEqual(audienceReply(h,s,"ulfric","values",t).line,audienceReply(h,s,"galmar","values",t).line);
 assert.ok(audienceMarkup(audienceReply(h,s,"galmar","peace",t),esc,btn).includes("war-audience:galmar:campaign"));
});
test("membership changes campaign replies; faction presence follows world control",()=>{
 const s=seedCivilWar(100),h=atDesk(createHero("Путник",0),"legion");h.guildMemberships={legion:{completed:0}};
 assert.ok(audienceReply(h,s,"tullius","campaign",t).line.includes("Присяга легиону"));
 const guard={role:"guard",place:"whiterun"},m={place:"whiterun"};
 assert.equal(factionPresence(s,"whiterun").control,"neutral");const old=civicVoice(s,guard,m,h);
 s.holds.whiterun.score=75;assert.equal(factionPresence(s,"whiterun").control,"legion");
 assert.notEqual(civicVoice(s,guard,m,h),old);assert.ok(factionMarkup(s,"whiterun",esc).includes("Имперский легион"));
 s.phase="reconstruction";s.winner="legion";assert.equal(factionPresence(s,"whiterun").recovery,true);
 assert.equal(audienceReply(h,s,"tullius","campaign",t).line,commanders[0].peace);
});
const req=(path,cookie="",body)=>new Request("http://localhost/api/"+path,{headers:{cookie,"content-type":"application/json"},...(body===undefined?{}:{method:"POST",body:JSON.stringify(body)})});
test("audience endpoint denies remote access and is read-only for a local player",async()=>{
 const db=openDB(":memory:");try{
 const reg=await api(req("register","",{name:"Альвар",race:0,password:"local-test-password"}),db);assert.equal(reg.status,200);const cookie=reg.headers.get("set-cookie").split(";")[0];
 const action={type:"audience",officer:"rikke",topic:"values"};
 assert.equal((await api(req("civil-war",cookie,action),db)).status,409);
 const row=await db.prepare("SELECT id,state FROM users WHERE handle=?").bind("альвар").first(),h=atDesk(JSON.parse(row.state),"legion");
 await db.prepare("UPDATE users SET state=?,version=version+1 WHERE id=?").bind(JSON.stringify(h),row.id).run();
 const before=await db.prepare("SELECT state,version FROM users WHERE id=?").bind(row.id).first();
 const res=await api(req("civil-war",cookie,action),db);assert.equal(res.status,200);assert.equal((await res.json()).name,"Легат Рикке");
 const after=await db.prepare("SELECT state,version FROM users WHERE id=?").bind(row.id).first();assert.deepEqual(after,before);
 }finally{db.close();}
});
