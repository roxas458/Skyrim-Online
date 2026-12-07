import test from "node:test";import assert from "node:assert/strict";
import {openDB} from "../src/sqlite.js";
import {cities} from "../public/world.js";
import {calendarAt,CALENDAR_EPOCH,WORLD_DAY,months} from "../public/world-calendar.js";
import {regionalClimate,regionFor,seasonalEconomy} from "../public/regional-weather.js";
import {advanceWorld,readWorldEconomy} from "../src/game/world-simulation.js";
const epoch=CALENDAR_EPOCH*WORLD_DAY;
test("calendar advances with existing hours, months, seasons and years",()=>{
 const a=calendarAt(epoch);assert.equal(a.year,201);assert.equal(a.day,1);assert.equal(a.month,0);assert.equal(a.seasonId,"winter");
 assert.equal(calendarAt(epoch+30*WORLD_DAY).month,1);assert.equal(calendarAt(epoch+180*WORLD_DAY).seasonId,"summer");assert.equal(calendarAt(epoch+360*WORLD_DAY).year,202);
 assert.equal(months.length,12);assert.equal(calendarAt(epoch+719999).hour,11);assert.equal(calendarAt(epoch+720000).hour,12);
});
test("nine regional climates agree on time but differ geographically and seasonally",()=>{
 const samples=cities.map(c=>regionalClimate(epoch+720000,c.id));assert.equal(new Set(samples.map(c=>c.region)).size,9);
 assert.ok(samples.every(c=>c.hour===12&&Number.isFinite(c.temperature)));
 assert.deepEqual(regionalClimate(epoch,"riften"),regionalClimate(epoch,"riften"));
 assert.equal(regionFor(cities[0]),cities[0].id);
 assert.ok(regionalClimate(epoch,"winterhold").temperature<regionalClimate(epoch,"riften").temperature);
 assert.ok(seasonalEconomy("riften",epoch).food<seasonalEconomy("riften",epoch+180*WORLD_DAY).food);
});
test("all nine warehouses advance without any players and never process a day twice",async()=>{
 const db=openDB(":memory:");
 try{
  await Promise.all([advanceWorld(db,epoch),advanceWorld(db,epoch)]);
  const first=await readWorldEconomy(db,epoch);assert.equal(first.length,9);assert.ok(first.every(r=>r.day===CALENDAR_EPOCH));
  await Promise.all([advanceWorld(db,epoch+WORLD_DAY),advanceWorld(db,epoch+WORLD_DAY)]);
  const second=await readWorldEconomy(db,epoch+WORLD_DAY);
  assert.ok(second.every((r,i)=>r.day===CALENDAR_EPOCH+1&&r.revision===first[i].revision+1&&r.flow.produced>=0));
  assert.deepEqual(second,await readWorldEconomy(db,epoch+WORLD_DAY));
  const later=await readWorldEconomy(db,epoch+4*WORLD_DAY);assert.ok(later.every(r=>r.day===CALENDAR_EPOCH+4));
 }finally{db.close();}
});
