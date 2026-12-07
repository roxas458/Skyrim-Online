import test from "node:test";import assert from "node:assert/strict";
import {seedWarehouse,dailyWarehouse,advanceWarehouse,warehouseDeltas} from "../public/warehouse.js";
import {goods,cities} from "../public/world.js";import {shops} from "../public/settlements.js";import {stockBase,stockState} from "../public/economy.js";import {CARAVAN_DAY} from "../public/caravans.js";
test("daily warehouse keeps previous inventory, consumes stock and processes production",()=>{
 const a=seedWarehouse("whiterun",10),b=structuredClone(a);b.counts["market:diamond"]=0;
 const x=dailyWarehouse("whiterun",a,11),y=dailyWarehouse("whiterun",b,11);
 assert.ok(x.counts["market:diamond"]>y.counts["market:diamond"]);assert.ok(x.flow.consumed>0);assert.ok(x.flow.produced>0);assert.ok(x.flow.processed>0);
 assert.deepEqual(x,dailyWarehouse("whiterun",a,11));
});
test("daily processing is deterministic and never creates negative stock",()=>{
 for(const c of cities){const a=seedWarehouse(c.id,10),b=advanceWarehouse(c.id,a,10,16);assert.ok(Object.values(b.counts).every(n=>Number.isSafeInteger(n)&&n>=0));assert.deepEqual(b,advanceWarehouse(c.id,a,10,16));const deltas=warehouseDeltas(c.id,b,16),item=goods.find(g=>g.id==="bread");assert.ok(stockState(c.id,shops(c.id)[0],item,16*CARAVAN_DAY,deltas["market:bread"]).count>=b.counts["market:bread"]);}
});
