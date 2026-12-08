import test from "node:test";
import assert from "node:assert/strict";
import {npcs,npcSchedule,roles} from "../public/npcs.js";
import {npcMotion,npcAnchors,baseNpcMotion,npcTravelPlan,NPC_WALK_SPEED,npcFieldPlan} from "../public/npc-movement.js";
import {BEHAVIOR_EPOCH,animalsNear,chooseLeisure,travelBehavior,severeWeather,postponeFieldTrip} from "../public/npc-behavior.js";
import {npcRoutine,npcMood} from "../public/npc-life.js";
import {regionalClimate} from "../public/regional-weather.js";
import {distance,validPoint,cities,location} from "../public/world.js";
import {buildingById} from "../public/interiors.js";
import {wildlifeEntries} from "../public/wildlife.js";
import {predatorSpecies} from "../public/wildlife-behaviour.js";
import {fieldResidents} from "../public/field-travel.js";
import {TRAVEL_CYCLE,TRAVEL_SPEED} from "../public/npc-travel.js";
import {npcLifePanel} from "../public/ui/npc-life-view.js";
import {createHero} from "../src/game.js";
const H=60000,D=24*H,E=BEHAVIOR_EPOCH;
test("local decisions use shared weather, preserve work, and retain continuous bounded paths",()=>{
 const residents=npcs.filter(n=>!n.travel&&!n.migration&&cities.some(c=>c.id===n.place));
 let shelter=0,company=0,night=0;
 for(const n of residents)for(const d of [0,1,2])for(const h of [6,11,17,20,23]){
  const t=E+d*D+h*H+59000,m=npcMotion(n,t),s=npcSchedule(n,t);
  assert.deepEqual(m,npcMotion(n,t));assert.ok(validPoint(m.position));
  if(!s.available||s.activity===roles[n.role].work)assert.ok(!m.routine);
  if(m.behavior?.id==="shelter"||m.behavior?.id==="night-rest"){
   assert.ok(m.routine?.venue==="public"&&m.interior);assert.deepEqual(m.position,buildingById(m.interior.building).door);
   if(m.behavior.id==="shelter")shelter++;else night++;
  }
  if(m.behavior?.id==="company")company++;
  const edge=t-59000;
  assert.ok(distance(npcMotion(n,edge-1).position,npcMotion(n,edge).position)<.001);
  assert.ok(distance(npcMotion(n,edge).position,npcMotion(n,edge+1000).position)<=NPC_WALK_SPEED+.00001);
 }
 assert.ok(shelter>0&&night>0&&company>0);
});
test("observations use sampled real animal positions, and local leisure reacts to creatures",()=>{
 let threat=null,animal=null;
 const n=npcs.find(n=>n.id==="whiterun-resident");
 for(let d=0;d<12&&!threat;d++)for(let h=7;h<19&&!threat;h++){
  const t=E+d*D+h*H,w=regionalClimate(t,n.place);
  if(severeWeather(w)||w.weather==="Лёгкий снег")continue;
  const entries=wildlifeEntries(t),a=entries.find(x=>x.active&&predatorSpecies.has(x.species));if(!a)continue;
  const anchors={leisure0:a.position,leisure1:{x:a.position.x+.3,y:a.position.y},home:{x:a.position.x+.6,y:a.position.y}};
  const r={id:"nature",label:"Прогулка",venue:"outdoor",until:t+H},selected={...anchors};
  selected[h%2===0?"leisure0":"leisure1"]=a.position;
  const result=chooseLeisure(n,t,r,selected,buildingById("whiterun-inn"));
  assert.ok(animalsNear(a.position,t).some(x=>x.id===a.id&&x.range===0));
  assert.equal(result.behavior.id,"caution");assert.equal(result.venue,"public");threat=result;
 }
 assert.ok(threat);
 const t=E+12*H;for(const a of wildlifeEntries(t).filter(x=>x.active&&x.category!=="aquatic"&&x.category!=="air").slice(0,20)){
  const found=animalsNear(a.position,t);assert.ok(found.some(x=>x.id===a.id));assert.ok(found.every(x=>x.range<=.85));assert.deepEqual(found,animalsNear(a.position,t));
 }
});
test("field trips respect forecasts at departure; travellers retain route speed and share reactions",()=>{
 let postponed=0;
 for(const n of fieldResidents)for(let d=0;d<8;d++){const t=E+d*D+8*H;if(postponeFieldTrip(t,n.place)){assert.equal(npcFieldPlan(n,t),null);postponed++;}}
 assert.ok(postponed>0);
 let seen=null;
 for(const n of npcs.filter(n=>n.wildernessResident)){
  const p=npcTravelPlan(n),base=Math.ceil((E+p.offset)/TRAVEL_CYCLE)*TRAVEL_CYCLE-p.offset;
  const t=base+p.camp.start+1000,m=npcMotion(n,t);
  assert.ok(m.camp&&!m.moving&&m.travelling);assert.ok(m.behavior);
  assert.deepEqual(m.behavior,travelBehavior(n,m,t));assert.deepEqual(m,npcMotion(n,t));
  assert.ok(distance(npcMotion(n,base+p.camp.end).position,npcMotion(n,base+p.camp.end+1000).position)<=TRAVEL_SPEED+.00001);
  if(!seen)seen={n,m,t};
 }
 assert.ok(seen);
 const html=npcLifePanel(createHero("Путник",0),seen.n,seen.m,seen.t,[],String);
 assert.ok(html.includes("Реакция на окружение"));assert.ok(html.includes(seen.m.behavior.label));assert.ok(npcMood(seen.n,seen.t,seen.m).reason);
 assert.equal(travelBehavior(seen.n,seen.m,E-1),null);
});
