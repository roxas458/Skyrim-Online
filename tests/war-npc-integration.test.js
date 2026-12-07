import test from "node:test";
import assert from "node:assert/strict";
import {commanderResidents} from "../public/data/npcs/commanders.js";
import {npcs,npcById,npcSchedule} from "../public/npcs.js";
import {npcMotion} from "../public/npc-movement.js";
import {residentAppearance} from "../public/npc-appearance.js";
import {buildingById,validInteriorPoint} from "../public/interiors.js";
import {audienceReason,audienceReply} from "../public/war-immersion.js";
import {seedCivilWar} from "../public/civil-war.js";
import {createHero} from "../src/game.js";
import {conversationMarkup} from "../public/ui/immersive-dialogue.js";
const H=60000,D=24*H,t=Math.floor(Date.UTC(2026,11,7)/D)*D+12*H+59000;
test("commanders share NPC registry and old Windhelm IDs",()=>{
 assert.equal(npcs.length,507);
 for(const [id,c] of Object.entries(commanderResidents)){const n=npcById(c.npcId);assert.ok(n);assert.equal(n.commander,id);assert.equal(n.warSide,c.side);assert.equal(n.race,c.race);assert.equal(n.sex,c.sex);assert.equal(residentAppearance(n).appearance.sex,c.sex);assert.equal(npcs.filter(x=>x.name===c.name).length,1);}
 assert.equal(npcById("windhelm-jarl").role,"jarl");assert.equal(npcById("windhelm-guard").role,"guard");
});
test("Solitude officers work inside existing headquarters, follow time and are available through nearby conversation",()=>{
 const s=seedCivilWar(100);
 for(const id of ["tullius","rikke"]){const n=npcById(commanderResidents[id].npcId),m=npcMotion(n,t);
 assert.equal(m.interior?.building,"guild-legion");assert.ok(validInteriorPoint(buildingById(m.interior.building),m.interior.position));
 const h=createHero("Путник",0);assert.ok(audienceReason(h,id,"values",t,"npc"));
 h.place=n.place;h.position={...m.position};h.interior={building:m.interior.building,position:{...m.interior.position}};
 assert.equal(audienceReason(h,id,"values",t,"npc"),null);assert.ok(audienceReply(h,s,id,"values",t,"npc").line);
 assert.ok(conversationMarkup(h,n,m,t,String,"main",s).includes("war-npc-audience:"+id+":values"));
 assert.equal(npcSchedule(n,t-9*H).available,false);assert.ok(audienceReason(h,id,"values",t-9*H,"npc"));
 assert.ok(audienceReason(h,id,"values",t,"invalid"));
 }
});
