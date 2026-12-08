import test from "node:test";
import assert from "node:assert/strict";
import {cities,location,distance,validPoint} from "../public/world.js";
import {npcs,npcById,npcSchedule,npcTask,roles} from "../public/npcs.js";
import {npcMotion,npcTravelPlan,npcMapEntries,npcsPresent} from "../public/npc-movement.js";
import {shopHours} from "../public/economy.js";
import {buildingById,objectApproach,entryPoint,objectsFor,INTERIOR_EPOCH} from "../public/interiors.js";
import {buildingDetails} from "../public/ui/interior-view.js";
import {hoursText} from "../public/ui/settlement-view.js";
import {TRAVEL_CYCLE,TRAVEL_SPEED} from "../public/npc-travel.js";
import {dialogueView} from "../public/dialogue.js";
import {createHero,act} from "../src/game.js";
const day=Math.floor(INTERIOR_EPOCH/1440000)*1440000,H=60000,btn=(n,k)=>n+":"+k;
test("all nine inns open all night with a real night shift, ordinary shops stay closed",()=>{
 for(const c of cities){
  const inn=buildingById(c.id+"-inn"),staff=npcById(c.id+"-inn-night"),regular=npcById(c.id+"-inn");
  for(let hour=0;hour<24;hour++){
   const t=day+1440000+hour*H+59000;
   assert.ok(shopHours({id:"inn"},t).available);
   assert.equal(hoursText(shopHours({id:"inn"},t)),"Круглосуточно");
   const worker=hour>=23||hour<10?staff:regular;
   assert.equal(npcSchedule(worker,t).activity,roles.inn.work);
   assert.equal(npcMotion(worker,t).interior?.building,inn.id);
  }
  const t=day+1440000+3*H+59000,h=createHero("Путник",0);
  h.place=c.id;h.position={...inn.door};h.gold=1000;
  assert.ok(buildingDetails(inn,h,t,String,btn).includes("building-enter:"+inn.id));
  act(h,{type:"interior-enter",building:inn.id},t);
  const counter=objectsFor(inn).find(o=>o.id==="counter");
  h.interior.position=objectApproach(inn,counter,entryPoint());
  const before=h.inventory.bread||0;act(h,{type:"buy",shop:"inn",item:"bread"},t);assert.equal(h.inventory.bread,before+1);
  h.interior.position=objectApproach(inn,objectsFor(inn).find(o=>o.id==="bed"),entryPoint());act(h,{type:"rest"},t);
  const shop=buildingById(c.id+"-shop"),other=createHero("Путник",0);other.place=c.id;other.position={...shop.door};
  assert.throws(()=>act(other,{type:"interior-enter",building:shop.id},t),/закрыта/);
 }
});
test("36 independent wilderness residents have distinct names, profession dialogue and valid continuous off-road journeys",()=>{
 const residents=npcs.filter(n=>n.wildernessResident);assert.equal(residents.length,36);
 assert.equal(new Set(residents.map(n=>n.name)).size,36);
 for(const c of cities)assert.deepEqual(residents.filter(n=>n.place===c.id).map(n=>n.role).sort(),["explorer","herbalist","hunter","patrol"]);
 for(const n of residents){
  const p=npcTravelPlan(n),h=createHero("Путник",0);assert.ok(npcTask(n));assert.ok(dialogueView(h,n).line);assert.equal(p.mode,"wilderness");assert.ok(p.outbound.points.every(validPoint));assert.ok(p.homeAt<TRAVEL_CYCLE);
  const at=x=>TRAVEL_CYCLE*10+x-p.offset;
  for(const phase of [p.depart,p.arrive,p.returnAt,p.homeAt])assert.ok(distance(npcMotion(n,at(phase)-1).position,npcMotion(n,at(phase)).position)<.001);
  const time=at(p.depart+Math.floor(p.duration/2)),m=npcMotion(n,time);
  assert.ok(m.travelling&&m.visible);assert.equal(m.activity,m.camp?"Разговаривает на привале":n.travel.purpose);
  assert.ok(distance(m.position,npcMotion(n,time+1000).position)<=TRAVEL_SPEED+.00001);
  assert.ok(npcMapEntries(time,1).some(e=>e.id===n.id&&e.travelling));
  assert.ok(npcsPresent(p.to,at(p.arrive+1000)).includes(n));
 }
});
