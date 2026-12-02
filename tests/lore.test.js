import test from "node:test";
import assert from "node:assert/strict";
import {createHero,act} from "../src/game.js";
import {cities,races,goods,tradeQuote,holdReputation} from "../public/world.js";
import {courts,merchants,raceOrigins,recipes,thaneThreshold} from "../public/lore.js";
test("Дворы, торговцы и расы",()=>{assert.equal(raceOrigins.length,races.length);for(const c of cities){assert.ok(courts[c.id].jarl);assert.ok(merchants[c.id].name);}});
test("Титул тана доступен за заслуги единожды, старые герои совместимы",()=>{const h=createHero("Путник",0);delete h.thanes;assert.throws(()=>act(h,{type:"thane"},100000));h.localContracts.whiterun={day:0,total:Math.ceil(thaneThreshold/3)};act(h,{type:"thane"},100000);assert.deepEqual(h.thanes,["whiterun"]);assert.throws(()=>act(h,{type:"thane"},100000));});
test("Торговля проверяет количество и остаток, цена определяется сервером",()=>{const h=createHero("Путник",0);h.gold=1000;const now=100000,g=goods.find(x=>x.id==="bread"),q=tradeQuote(g,h.place,now,h);act(h,{type:"buy",item:"bread",quantity:5,price:0},now);assert.equal(h.gold,1000-q.buy*5);assert.equal(h.inventory.bread,5);assert.throws(()=>act(h,{type:"buy",item:"bread",quantity:-1},now));assert.throws(()=>act(h,{type:"sell",item:"bread",quantity:6},now));act(h,{type:"sell",item:"bread",quantity:5},now);assert.equal(h.gold,1000-(q.buy-q.sell)*5);});
test("Ремесло потребляет материалы",()=>{const h=createHero("Путник",0);assert.throws(()=>act(h,{type:"craft",item:"cloth"},100000));h.inventory={hide:2,linen:1};act(h,{type:"craft",item:"cloth"},100000);assert.equal(h.inventory.cloth,1);assert.equal(h.inventory.hide,0);assert.equal(h.inventory.linen,0);assert.equal(h.crafted,1);});
