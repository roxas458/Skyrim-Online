import test from "node:test";
import assert from "node:assert/strict";
import {createHero,act} from "../src/game.js";
import {inventoryItems,totalWeight,inventoryAction,canDiscard} from "../public/inventory.js";
import {goods} from "../public/world.js";
import {itemArt} from "../public/item-art.js";
test("inventory categories, weight and favorites",()=>{const h=createHero("Путник",0);h.inventory={book:1,bread:2,iron:3};assert.equal(totalWeight(h),4.4);assert.equal(inventoryItems(h,"books")[0].id,"book");assert.equal(inventoryItems(h,"food").length,1);act(h,{type:"favorite",item:"bread"},100000);assert.equal(inventoryItems(h,"favorites")[0].id,"bread");act(h,{type:"favorite",item:"bread"},100000);assert.equal(inventoryItems(h,"favorites").length,0);});
test("discard validates count and protects equipped items",()=>{const h=createHero("Путник",0);h.inventory={cloth:1};act(h,{type:"equip",item:"cloth"},100000);assert.equal(inventoryAction(h,"cloth")[1],"unequip");assert.equal(canDiscard(h,"cloth"),false);assert.throws(()=>act(h,{type:"discard",item:"cloth"},100000));act(h,{type:"unequip",item:"cloth"},100000);act(h,{type:"favorite",item:"cloth"},100000);act(h,{type:"discard",item:"cloth"},100000);assert.equal(h.inventory.cloth,0);assert.deepEqual(h.favorites,[]);assert.throws(()=>act(h,{type:"discard",item:"cloth"},100000));});
test("all goods have an original SVG preview",()=>{for(const g of goods){const art=itemArt(g.id);assert.ok(art.startsWith("<svg"));assert.ok(art.endsWith("</svg>"));}});
