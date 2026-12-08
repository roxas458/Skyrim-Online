import test from "node:test";
import assert from "node:assert/strict";
import {guilds} from "../public/guilds.js";
import {npcs,npcById,npcSchedule} from "../public/npcs.js";
import {npcMotion,npcMapEntries,NPC_WALK_SPEED,npcsPresent} from "../public/npc-movement.js";
import {factionLife,factionColleagues,factionOverview} from "../public/faction-life.js";
import {FACTION_EPOCH,factionSchedule} from "../public/faction-schedule.js";
import {buildingById,validInteriorPoint,interiorPath,entryPoint} from "../public/interiors.js";
import {scheduledConversations,speakersNear} from "../public/dynamic-conversations.js";
import {interactionState} from "../public/proximity.js";
import {distance} from "../public/world.js";
import {guildMarkup,guildDirectory} from "../public/ui/guild-view.js";
import {npcLifePanel} from "../public/ui/npc-life-view.js";
import {createHero} from "../src/game.js";
const H=60000,D=24*H,E=FACTION_EPOCH,btn=(n,k)=>n+":"+k;
test("five guild headquarters have twenty distinct named residents with real indoor locations",()=>{
 const roster=npcs.filter(n=>n.guildMember);
 assert.equal(roster.length,20);assert.equal(new Set(roster.map(n=>n.name)).size,20);
 for(const g of guilds){
  const members=roster.filter(n=>n.guildMember===g.id);assert.equal(members.length,4);
  const b=buildingById("guild-"+g.id);
  for(const h of [12,18,19]){
   const t=E+D+h*H+59000,life=factionLife(g.id,t);
   assert.equal(life.present,4);assert.equal(Object.values(life.activities).reduce((a,b)=>a+b,0),4);
   const spots=new Set();
   for(const n of members){
    const m=npcMotion(n,t);
    assert.deepEqual(m,npcMotion(n,t));assert.equal(m.interior.building,b.id);assert.equal(m.faction.guild,g.id);
    assert.deepEqual(m.position,b.door);assert.ok(validInteriorPoint(b,m.interior.position));assert.ok(interiorPath(b,entryPoint(),m.interior.position));
    spots.add(JSON.stringify(m.interior.position));
    assert.ok(npcsPresent(g.city,t).includes(n));assert.ok(!npcMapEntries(t,8).some(e=>e.id===n.id));
    const hero=createHero("Путник",0);hero.position={...b.door};hero.interior={building:b.id,position:{...m.interior.position},move:null};
    assert.ok(interactionState(hero,n,t,m).canTalk);
    const edge=t-59000;
    assert.ok(distance(npcMotion(n,edge-1).position,npcMotion(n,edge).position)<.001);
    assert.ok(distance(npcMotion(n,edge).position,npcMotion(n,edge+1000).position)<=NPC_WALK_SPEED+.00001);
   }
   assert.equal(spots.size,4);
  }
  assert.equal(factionLife(g.id,E+D+3*H+59000).present,0);
  assert.equal(factionSchedule(members[0],E-1,npcSchedule(members[0],E-1)),null);
 }
});
test("shared meetings create real co-located faction dialogue, bounded colleague summaries and UI",()=>{
 const t=E+4*D+18*H+30000,hero=createHero("Путник",0);
 for(const g of guilds){
  const life=factionLife(g.id,t),members=life.roster.map(r=>r.npc);
  assert.equal(life.activities.meeting,4);
  assert.equal(life.next.id,"study");
  const talks=scheduledConversations(g.city,t).filter(c=>c.relationship==="faction"&&c.topic==="faction:"+g.id);
  assert.ok(talks.length>=1);
  for(const c of talks){
   assert.equal(c.room,"guild-"+g.id);
   assert.ok(c.speakers.every(id=>members.some(n=>n.id===id)));
   assert.ok(speakersNear(...c.speakers.map(id=>npcMotion(npcById(id),t))));
  }
  for(const n of members){
   const links=factionColleagues(n,t);assert.equal(links.length,3);assert.ok(links.every(c=>c.meetings>=3&&c.meetings<=7));
   assert.ok(links.every(c=>factionColleagues(c.npc,t).some(k=>k.npc.id===n.id&&k.meetings===c.meetings)));
  }
  assert.ok(guildMarkup(hero,g,t,String,btn).includes("Повседневная жизнь фракции"));
  assert.ok(guildMarkup(hero,g,t,String,btn).includes(members[0].name));
  const html=npcLifePanel(hero,members[0],npcMotion(members[0],t),t,[],String);
  assert.ok(html.includes("Товарищи по организации"));assert.ok(html.includes(members[1].name));
 }
 assert.equal(factionOverview(t).reduce((n,g)=>n+g.present,0),20);
 assert.ok(guildDirectory(hero,t,String,btn).includes("В зале: 4/4"));
});
