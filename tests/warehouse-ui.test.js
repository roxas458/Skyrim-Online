import test from "node:test";import assert from "node:assert/strict";
import {warehousePanel} from "../public/ui/economy-view.js";
import {seedWarehouse,dailyWarehouse,warehouseDeltas} from "../public/warehouse.js";
import {CARAVAN_DAY} from "../public/caravans.js";
test("warehouse panel reports production and actual shortage data for current town only",()=>{
 const a=seedWarehouse("whiterun",10),b=dailyWarehouse("whiterun",a,11),now=11*CARAVAN_DAY;
 const html=warehousePanel("whiterun",{place:"whiterun",day:11,flow:b.flow,deltas:warehouseDeltas("whiterun",b,11)},now,String);
 assert.ok(html.includes("Постоянный склад"));assert.ok(html.includes("Пекарня"));assert.ok(html.includes("Потребление"));
 assert.ok(warehousePanel("riften",{place:"whiterun",day:11},now,String).includes("после прибытия"));
});
