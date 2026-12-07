import test from "node:test";import assert from "node:assert/strict";
import {roomMarkup,buildingDirectory,buildingDetails,buildingPins} from "../public/ui/interior-view.js";
import {buildingById,objectsFor,buildingsAt,INTERIOR_EPOCH} from "../public/interiors.js";
import {createHero,act} from "../src/game.js";
const t=INTERIOR_EPOCH+720000,btn=(n,k)=>n+":"+k;
test("directory, door and floor plan point to real actions",()=>{const h=createHero("Путник",0),b=buildingById("whiterun-inn");assert.equal(buildingsAt("whiterun").length,5);assert.ok(buildingDirectory("whiterun",h,t,String,btn).includes("building:whiterun-inn"));assert.ok(buildingPins("whiterun",h,String).includes("building:whiterun-inn"));assert.ok(!buildingDetails(b,h,t,String,btn).includes("building-enter:"));h.position={...b.door};assert.ok(buildingDetails(b,h,t,String,btn).includes("building-enter:whiterun-inn"));act(h,{type:"interior-enter",building:b.id},t);const html=roomMarkup(b,h,String);for(const o of objectsFor(b))assert.ok(html.includes("interior-object:"+o.id));assert.ok(html.includes("data-room-plan"));});

test("traveller detail remains usable without a local hero",async()=>{const {tripDetails}=await import("../public/ui/npc-view.js"),{npcById}=await import("../public/npcs.js"),{npcMotion}=await import("../public/npc-movement.js");const n=npcById("riverwood-traveller");assert.ok(tripDetails(n,npcMotion(n,t),String,btn).includes("npc-locate:"+n.id));});
