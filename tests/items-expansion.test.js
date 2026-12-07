import test from "node:test";
import assert from "node:assert/strict";
import {expansionGoods} from "../public/data/items/expansion.js";
import {goods} from "../public/world.js";
import {equipment,consumables,shops,shopAllows,weaponRating,armorRating} from "../public/settlements.js";
import {itemWeight,inventoryItems} from "../public/inventory.js";
import {seedWarehouse,warehouseDeltas} from "../public/warehouse.js";
import {stockBase,stockKey,economyDay} from "../public/economy.js";
import {recipes} from "../public/crafting.js";
import {createHero,act} from "../src/game.js";
import {buildingById,objectsFor,objectApproach,entryPoint} from "../public/interiors.js";
const t=720000;
test("expansion adds 113 unique usable catalog entries across seven categories",()=>{
 assert.equal(expansionGoods.length,113);assert.equal(goods.length,431);
 const counts={};for(const g of expansionGoods){counts[g.category]=(counts[g.category]||0)+1;assert.ok(g.base>0&&itemWeight(g.id)===g.weight);assert.equal(goods.filter(x=>x.id===g.id).length,1);if(g.equip)assert.deepEqual(equipment[g.id],g.equip);if(g.effect)assert.deepEqual(consumables[g.id],g.effect);}
 assert.deepEqual(counts,{weapons:25,equipment:39,potions:8,ingredients:11,materials:12,food:8,misc:10});
});
test("new stock is supported without replacing existing inventory balances",()=>{
 const day=economyDay(t),state=seedWarehouse("whiterun",day),market=shops("whiterun").find(s=>s.id==="market");
 for(const g of expansionGoods){assert.ok(shopAllows(market,g));const k=stockKey(market.id,g.id);assert.equal(state.counts[k],stockBase("whiterun",market,g,day*1440000));delete state.counts[k];}
 state.counts["market:bread"]+=2;
 const d=warehouseDeltas("whiterun",state,day);assert.equal(d["market:bread"],2);
 for(const g of expansionGoods)assert.equal(d[stockKey(market.id,g.id)],0);
});
test("virtual equipment and restorative elixirs work through existing server actions",()=>{
 const h=createHero("Путник",0);h.inventory.nordicSword=1;h.inventory.furArmor=1;h.inventory.harmonyPotion=1;
 act(h,{type:"equip",item:"nordicSword"},t);act(h,{type:"equip",item:"furArmor"},t);
 assert.equal(weaponRating(h),17);assert.ok(armorRating(h)>=10);assert.ok(inventoryItems(h,"weapons").some(g=>g.id==="nordicSword"));
 h.vitals={...h.vitals,health:10,magicka:10,stamina:10,updatedAt:t};
 act(h,{type:"consume",item:"harmonyPotion"},t);assert.equal(h.vitals.health,35);assert.equal(h.vitals.magicka,35);assert.equal(h.vitals.stamina,35);assert.equal(h.inventory.harmonyPotion,0);
});
test("new virtual jewelry recipe is server gated and consumes inventory only once",()=>{
 const h=createHero("Путник",0),b=buildingById("whiterun-shop"),o=objectsFor(b).find(o=>o.action==="crafting:forge");
 h.inventory.silverIngot=2;assert.throws(()=>act(h,{type:"craft-station",station:"forge",item:"silverNecklace"},t));
 h.interior={building:b.id,position:objectApproach(b,o,entryPoint()),move:null};h.position=b.door;
 act(h,{type:"craft-station",station:"forge",item:"silverNecklace"},t);assert.equal(h.inventory.silverNecklace,1);assert.equal(h.inventory.silverIngot,0);assert.throws(()=>act(h,{type:"craft-station",station:"forge",item:"silverNecklace"},t));
 assert.ok(recipes.length>150);assert.equal(new Set(recipes.map(r=>r.id)).size,recipes.length);
});
