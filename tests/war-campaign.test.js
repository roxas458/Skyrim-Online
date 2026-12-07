import test from "node:test";
import assert from "node:assert/strict";
import {seedCivilWar,advanceCivilWarState,warTotals} from "../public/civil-war.js";
import {warChapters,campaignRecord,campaignReason,completeCampaignChapter,actingCourt} from "../public/war-campaign.js";
import {createHero} from "../src/game.js";
import {city,pointOf} from "../public/world.js";
import {openDB} from "../src/sqlite.js";
import {api,snapshot} from "../src/api.js";
import {campaignMarkup} from "../public/ui/civil-war-view.js";
const move=(h,id)=>{h.place=id;h.position=pointOf(city(id));h.interior=null;h.journey=null;};
for(const side of ["legion","stormcloaks"])test("ordered campaign "+side+" changes shared holds and finishes once",()=>{
 const h=createHero("Путник",0),s=seedCivilWar(100),chapters=warChapters(side);
 h.guildMemberships={[side]:{completed:0}};assert.equal(chapters.length,6);
 assert.ok(campaignReason(h,s,"finale"));
 for(const c of chapters){move(h,c.hold);assert.equal(campaignReason(h,s,c.id),null);completeCampaignChapter(h,s,c.id);assert.ok(campaignReason(h,s,c.id));}
 assert.equal(s.winner,side);assert.equal(s.phase,"reconstruction");assert.equal(warTotals(s)[side],9);assert.ok(campaignRecord(h).finished);
 assert.equal(advanceCivilWarState(s,105).winner,side);
 assert.ok(campaignMarkup(h,s,String,(label,key)=>label+":"+key).includes("Личная кампания завершена"));
});
test("existing state and rulers are preserved while new office holders follow control",()=>{
 const s=seedCivilWar(100);
 assert.equal(actingCourt(s,"whiterun").jarl,"Балгруф Старший");
 s.holds.whiterun.score=-75;assert.equal(actingCourt(s,"whiterun").jarl,"Вигнар Серая Грива");
 s.holds.riften.score=75;assert.equal(actingCourt(s,"riften").jarl,"Мавен Чёрный Вереск");
 s.holds.whiterun.score=75;assert.equal(actingCourt(s,"whiterun").changed,false);
 const h=createHero("Путник",0);assert.ok(campaignReason(h,s,"oath"));
 h.guildMemberships={legion:{completed:0}};move(h,"solitude");completeCampaignChapter(h,s,"oath");
 for(const hold of Object.values(s.holds))hold.score=90;
 assert.equal(advanceCivilWarState(s,104).phase,"campaign");
});
const req=(path,cookie="",body)=>new Request("http://localhost/api/"+path,{headers:{cookie,"content-type":"application/json"},...(body===undefined?{}:{method:"POST",body:JSON.stringify(body)})});
test("chapter API rejects non-members and duplicate concurrent claims",async()=>{
 const db=openDB(":memory:");try{
 const reg=await api(req("register","",{name:"Альвар",race:0,password:"local-test-password"}),db);
 assert.equal(reg.status,200);const cookie=reg.headers.get("set-cookie").split(";")[0];
 const action={type:"chapter",chapter:"oath"};
 assert.equal((await api(req("civil-war",cookie,action),db)).status,409);
 const row=await db.prepare("SELECT id,state FROM users WHERE handle=?").bind("альвар").first(),h=JSON.parse(row.state);
 h.guildMemberships={legion:{completed:0}};move(h,"solitude");
 await db.prepare("UPDATE users SET state=?,version=version+1 WHERE id=?").bind(JSON.stringify(h),row.id).run();
 const results=await Promise.all([api(req("civil-war",cookie,action),db),api(req("civil-war",cookie,action),db)]);
 assert.equal(results.filter(r=>r.status===200).length,1);
 const snap=await snapshot(req("world",cookie),db);assert.equal(snap.hero.warCampaign.completed,1);assert.equal(snap.hero.gold,h.gold+25);
 assert.equal(snap.civilWar.campaignMode,"chapters");
 }finally{db.close();}
});
