import test from "node:test";
import assert from "node:assert/strict";
import {walkingSeconds,formatTravel,worldPosition} from "../public/world.js";
import {createHero,act} from "../src/game.js";
test("walking is forty times slower than the original before rounding",()=>{const a={x:40,y:40},b={x:40,y:50};assert.equal(walkingSeconds(a,b,1),200);assert.equal(walkingSeconds(a,b,0),167);});
test("long routes last minutes and sprint is still slow",()=>{const h=createHero("Путник",1);act(h,{type:"travel",to:"riften"},100000);assert.ok(h.journey.end-h.journey.start>300000);const before=worldPosition(h,101000);act(h,{type:"sprint"},101000);assert.deepEqual(worldPosition(h,101000),before);assert.ok(h.journey.end-h.journey.start>200000);});
test("human readable travel times",()=>{assert.equal(formatTravel(61),"1 мин. 1 сек.");assert.equal(formatTravel(3660),"1 ч. 1 мин.");});
