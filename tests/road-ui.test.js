import test from "node:test";import assert from "node:assert/strict";
import {roadLayerMarkup,signpostMarkup,carriageMarkup,routeDetails} from "../public/ui/road-view.js";
import {roadGraph,roadJunctions,carriageStops} from "../public/roads.js";
import {createHero,act} from "../src/game.js";
import {location} from "../public/world.js";
const btn=(label,key)=>label+":"+key,t=720000;
test("road layer and signposts reference actual graph, and junction travel works",()=>{const h=createHero("Путник",0),html=roadLayerMarkup();assert.equal((html.match(/class="road-edge"/g)||[]).length,roadGraph().edges.length);for(const p of roadJunctions)assert.ok(html.includes("road-sign:"+p.id));assert.ok(signpostMarkup("tundracross",h,t,String,btn).includes("road-go:tundracross"));act(h,{type:"road-waypoint",to:"tundracross"},t);assert.equal(h.journey.mode,"road");const junction=roadJunctions.find(p=>p.id==="tundracross");assert.deepEqual(h.journey.target,{x:junction.x,y:junction.y});assert.deepEqual(h.journey.path.at(-1),h.journey.target);});
test("carriage menu exposes affordable real departures from authorized stops only",()=>{const h=createHero("Путник",0);h.gold=100;assert.ok(carriageMarkup(h,t,String,btn).includes("carriage-ride:riften"));h.position={...location("morthal")};assert.ok(!carriageMarkup(h,t,String,btn).includes("carriage-ride:"));assert.ok(routeDetails(location("whiterun"),location("riften"),0,String).includes("Рифтен"));});
