import test from "node:test";
import assert from "node:assert/strict";
import {npcs,npcById,npcSchedule} from "../public/npcs.js";
import {npcMotion,npcAnchors,npcMapEntries,NPC_WALK_SPEED,NPC_DETAIL_ZOOM} from "../public/npc-movement.js";
import {location,distance,validPoint} from "../public/world.js";
import {npcMapDialog,npcDialog} from "../public/ui/npc-view.js";
import {createHero,act} from "../src/game.js";
const H=60000,DAY=24*H,npc=npcById("whiterun-merchant");
test("all NPC anchors and motion stay in valid local settlement bounds",()=>{
 for(const n of npcs.filter(n=>!n.travel&&!n.migration)){
  const center=location(n.place);
  for(const p of Object.values(npcAnchors(n))){assert.ok(validPoint(p));assert.ok(distance(center,p)<=.65);}
  for(let hour=0;hour<24;hour++)for(const elapsed of [0,500,7000,30000,59999]){
   const t=hour*H+elapsed,m=npcMotion(n,t);
   assert.ok(validPoint(m.position));assert.ok(distance(center,m.position)<=.65);
   assert.equal(m.available,npcSchedule(n,t).available);
   assert.deepEqual(m,npcMotion(n,t+DAY));
  }
 }
});
test("local path is continuous at hour and midnight boundaries with bounded speed",()=>{
 for(const n of npcs.filter(n=>!n.travel&&!n.migration))for(let hour=0;hour<=24;hour++){
  const t=hour*H,before=npcMotion(n,t-1),after=npcMotion(n,t);
  assert.ok(distance(before.position,after.position)<.001);
  const a=npcMotion(n,t+1000),b=npcMotion(n,t+2000);
  assert.ok(distance(a.position,b.position)<=NPC_WALK_SPEED+.00001);
 }
});
test("work commute progresses slowly; sleeping NPC disappears after reaching home",()=>{
 const start=npcMotion(npc,8*H),later=npcMotion(npc,8*H+3000),end=npcMotion(npc,8*H+59000);
 assert.equal(start.moving,true);assert.ok(distance(start.position,later.position)>0);
 assert.equal(end.moving,false);assert.deepEqual(end.position,npcAnchors(npc).work);
 const home=npcMotion(npc,22*H);
 assert.equal(home.visible,true);assert.equal(home.available,false);assert.equal(npcMotion(npc,23*H).visible,false);
});
test("overview clusters and detailed NPC markers reflect the same world clock",()=>{
 const time=12*H+30000,clusters=npcMapEntries(time,1),details=npcMapEntries(time,NPC_DETAIL_ZOOM);
 const groups=clusters.filter(e=>e.kind==="cluster"),road=clusters.filter(e=>e.travelling);
 assert.equal(groups.length,54);
 assert.equal(groups.reduce((sum,c)=>sum+c.total,0)+road.length,npcs.length);
 assert.equal(groups.reduce((sum,c)=>sum+c.count,0)+road.length,details.length);
 assert.equal(new Set(details.map(d=>d.id)).size,details.length);
 assert.deepEqual(details,npcMapEntries(time+7*DAY,10));
});
test("remote map inspection is read only; local conversation is still authoritative",()=>{
 const hero=createHero("Путник",0);let html="";
 const ctx={hero,now:()=>12*H,esc:String,btn:(label,key)=>label+":"+key,shell:(title,body)=>{html=title+body;},notify:()=>{throw Error("unexpected notification")}};
 npcMapDialog("riften-merchant",ctx);assert.ok(html.includes("locate:riften"));assert.ok(!html.includes("npc-talk:"));
 assert.throws(()=>act(hero,{type:"npc-talk",npc:"riften-merchant",topic:"greeting"},12*H));
 npcMapDialog(npc.id,ctx);assert.ok(html.includes("npc-approach:"+npc.id));assert.ok(!html.includes("npc-talk:"));hero.position={...npcMotion(npc,12*H).position};npcMapDialog(npc.id,ctx);assert.ok(html.includes("npc-dialogue:"+npc.id));assert.ok(html.includes("npc-quick-view:"+npc.id));npcDialog("npc-quick-view:"+npc.id,ctx);assert.ok(html.includes("npc-talk:"+npc.id));assert.throws(()=>act(hero,{type:"npc-talk",npc:npc.id,topic:"greeting"},22*H));
});
