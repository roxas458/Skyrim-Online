import test from "node:test";
import assert from "node:assert/strict";
import {recipes,enchantments,craftPlan,planStatus,gearState} from "../public/crafting.js";
import {goods} from "../public/world.js";
import {enchantedRecovery} from "../public/data/crafting.js";
import {createHero,act} from "../src/game.js";
import {buildingById,objectsFor,objectApproach,entryPoint} from "../public/interiors.js";
import {craftingMarkup,CRAFT_PAGE_SIZE} from "../public/ui/crafting-view.js";
const t=720000,b=buildingById("whiterun-shop"),btn=(n,k)=>'<button data-do="'+k+'">'+n+'</button>';
function near(h,id){const o=objectsFor(b).find(o=>o.action==="crafting:"+id);h.interior={building:b.id,position:objectApproach(b,o,entryPoint()),move:null};h.position=b.door;}
test("expanded game recipes are catalogue-valid and unique; old costs retained",()=>{
 assert.ok(recipes.length>150);assert.equal(new Set(recipes.map(r=>r.id)).size,recipes.length);
 for(const r of recipes){assert.ok(goods.some(g=>g.id===r.item));assert.ok(r.output>=1);assert.ok(r.required<=100);assert.ok(Object.entries(r.requires).every(([id,n])=>id!==r.item&&goods.some(g=>g.id===id)&&Number.isSafeInteger(n)&&n>0));}
 for(const id of ["dragonplateArmor","nordicArmor","furArmor","flawlessRuby","healthUltimate","magickaUltimate","staminaUltimate","leatherStrips","travelBlanket"])assert.ok(recipes.some(r=>r.item===id));
 assert.deepEqual(recipes.find(r=>r.item==="silverRing").requires,{silverIngot:1});
 assert.equal(enchantments.length,6);
});
test("atomic virtual batches reject invalid quantities and insufficient resources",()=>{
 const h=createHero("Путник",0);near(h,"forge");h.inventory.silverIngot=5;const before=h.xp;
 for(const quantity of [0,-1,1.5,11,"2",null])assert.throws(()=>act(h,{type:"craft-station",station:"forge",item:"silverRing",quantity},t));
 assert.throws(()=>act(h,{type:"craft-station",station:"forge",item:"silverRing",quantity:6},t));assert.equal(h.inventory.silverIngot,5);assert.equal(h.xp,before);
 act(h,{type:"craft-station",station:"forge",item:"silverRing",quantity:5},t);assert.equal(h.inventory.silverRing,5);assert.equal(h.inventory.silverIngot,0);assert.equal(h.crafted,5);
 h.inventory.hide=2;act(h,{type:"craft-station",station:"forge",item:"leatherStrips",quantity:2},t);assert.equal(h.inventory.leatherStrips,6);assert.equal(h.inventory.hide,0);
});
test("advanced enchantments preserve old state and bounded recovery; material-sensitive upgrades",()=>{
 const h=createHero("Путник",0);h.skills={...h.skills,enchanting:80,smithing:80};h.inventory.silverRing=1;h.inventory.greaterSoulGem=1;near(h,"enchanting");
 assert.throws(()=>act(h,{type:"craft-station",station:"enchanting",item:"silverRing",option:"clarityGreater",quantity:2},t));
 act(h,{type:"craft-station",station:"enchanting",item:"silverRing",option:"clarityGreater"},t);h.equipped.ring="silverRing";
 assert.equal(gearState(h,"silverRing").enchantment,"clarityGreater");assert.equal(enchantedRecovery(h,"magicka"),.15);assert.equal(h.inventory.greaterSoulGem,0);
 h.inventory.nordicArmor=1;h.inventory.quicksilverIngot=1;near(h,"workbench");
 assert.deepEqual(craftPlan(h,"workbench","nordicArmor").requires,{quicksilverIngot:1});
 act(h,{type:"craft-station",station:"workbench",item:"nordicArmor"},t);assert.equal(gearState(h,"nordicArmor").rank,1);
});
test("paged category view and batch preview remain usable",()=>{
 const h=createHero("Путник",0);near(h,"forge");h.inventory.silverIngot=10;
 const html=craftingMarkup(h,"forge",t,String,btn,null,{filter:"equipment",page:0});
 assert.ok(html.includes("craft-filter:forge:equipment:0"));assert.ok(html.includes("Страница 1 /"));assert.ok((html.match(/data-do="craft-select:/g)||[]).length<=CRAFT_PAGE_SIZE);
 const materials=craftingMarkup(h,"forge",t,String,btn,null,{filter:"materials",page:0,quantity:2});
 assert.ok(materials.includes("craft-batch:forge:"));assert.ok(materials.includes("результат"));
 const empty=craftingMarkup(h,"forge",t,String,btn,null,{filter:"potions",page:999});assert.ok(empty.includes("Нет рецептов в этой категории."));
});

test("a vanished recipe selection cannot transfer a batch quantity to another recipe",()=>{
 const h=createHero("Путник",0);near(h,"forge");
 const html=craftingMarkup(h,"forge",t,String,btn,"removed-item:none",{filter:"materials",page:0,quantity:10});
 assert.match(html,/результат (1|3) ед\./);
 assert.doesNotMatch(html,/результат (10|30) ед\./);
});
