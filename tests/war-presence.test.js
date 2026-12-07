import test from "node:test";
import assert from "node:assert/strict";
import {seedCivilWar} from "../public/civil-war.js";
import {worldPresence,warPlace,regionalPresence,warBulletin,roomFaction,headquartersFor} from "../public/war-presence.js";
import {presencePanel,regionalPresenceMarkup,roomBannerMarkup} from "../public/ui/war-presence-view.js";
import {roomMarkup} from "../public/ui/interior-view.js";
import {buildingById} from "../public/interiors.js";
import {location,cities} from "../public/world.js";
import {createHero} from "../src/game.js";
const esc=String,btn=(n,k)=>n+":"+k;
test("presence uses only existing unique locations and shared hold control",()=>{
 const s=seedCivilWar(100),entries=worldPresence(s);
 assert.equal(entries.filter(p=>p.kind==="seat").length,9);assert.ok(entries.some(p=>p.kind==="camp"));
 assert.equal(new Set(entries.map(p=>p.id)).size,entries.length);
 for(const p of entries){assert.ok(location(p.id));assert.ok(regionalPresence(s,p.hold).some(r=>r.id===p.id));}
 assert.equal(warPlace(s,"fortgreymoor"),null);assert.equal(warPlace(null,"whiterun"),null);
 assert.equal(warPlace(s,"whiterun").side,"neutral");s.holds.whiterun.score=75;assert.equal(warPlace(s,"whiterun").side,"legion");
 for(const p of regionalPresence(s,"whiterun"))assert.equal(p.side,"legion");
 s.phase="reconstruction";for(const p of worldPresence(s))assert.equal(p.status,"recovery");
});
test("bulletins reflect transition, hardship and recovery without mutating state",()=>{
 const s=seedCivilWar(100);assert.equal(warBulletin(s,"whiterun").title,"Владение сохраняет нейтралитет");
 s.holds.whiterun.stability=30;assert.equal(warBulletin(s,"whiterun").title,"Трудности местных общин");
 s.history.push({type:"control",hold:"whiterun",day:100,side:"legion"});s.holds.whiterun.score=80;
 const before=structuredClone(s);assert.equal(warBulletin(s,"whiterun").title,"Перемена управления");assert.deepEqual(s,before);
 s.phase="reconstruction";assert.equal(warBulletin(s,"whiterun").title,"Восстановление владения");
});
test("headquarters and court banners use existing rooms with no new collision objects",()=>{
 const s=seedCivilWar(100),h=createHero("Путник",0),b=buildingById("whiterun-court");
 for(const side of ["legion","stormcloaks"]){const hq=headquartersFor(side);assert.ok(hq);assert.equal(roomFaction(s,buildingById(hq.id)),side);}
 assert.equal(roomFaction(s,b),"neutral");s.holds.whiterun.score=-75;assert.equal(roomFaction(s,b),"stormcloaks");
 const html=roomMarkup(b,h,esc,s);assert.ok(html.includes("war-room-banner stormcloaks"));
 assert.equal((html.match(/data-do="interior-object:/g)||[]).length,(roomMarkup(b,h,esc).match(/data-do="interior-object:/g)||[]).length);
 assert.equal(roomBannerMarkup(null,esc),"");
});
test("regional UI links to existing atlas and headquarters actions",()=>{
 const s=seedCivilWar(100),html=regionalPresenceMarkup(s,"solitude",esc,btn);
 assert.ok(html.includes("locate:solitude"));assert.ok(presencePanel(s,"solitude",esc,btn).includes("guild-info:legion"));
 assert.equal(presencePanel(s,"nonexistent",esc,btn),"");
});
