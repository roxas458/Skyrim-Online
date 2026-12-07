import test from "node:test";import assert from "node:assert/strict";
import {simulationMarkup,regionalPanel,temperatureText} from "../public/ui/world-simulation-view.js";
import {CALENDAR_EPOCH,WORLD_DAY,calendarAt} from "../public/world-calendar.js";
import {cities} from "../public/world.js";
import {households} from "../public/households.js";
import {npcs} from "../public/npcs.js";
test("simulation overview uses persisted flows and real regional data",()=>{
 const now=CALENDAR_EPOCH*WORLD_DAY+720000,btn=(label,key)=>label+":"+key,calendar=calendarAt(now);
 const economy=cities.map(c=>({place:c.id,day:calendar.absoluteDay,revision:1,flow:{produced:123,consumed:45,shortages:6}}));
 const html=simulationMarkup({now,calendar,economy},String,btn);
 for(const c of cities){assert.ok(html.includes(c.name));assert.ok(html.includes("settlement:"+c.id));}
 assert.ok(html.includes(calendar.date));assert.ok(html.includes("123"));assert.ok(html.includes("<b>"+npcs.length+"</b>"));assert.ok(html.includes("<b>"+households.length+"</b>"));assert.ok(regionalPanel("winterhold",now,String).includes("°C"));assert.equal(temperatureText(3),"+3 °C");
});
