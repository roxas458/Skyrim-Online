import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {inventoryView} from "../public/ui/inventory-view.js";
import {createHero} from "../src/game.js";
const read=p=>readFileSync(new URL("../"+p,import.meta.url),"utf8");
test("inventory keeps category and item actions while exposing item details",()=>{
 const hero=createHero("Путник",0);hero.inventory.bread=3;hero.favorites=["bread"];
 const {html,selected}=inventoryView(hero,{now:()=>Date.UTC(2026,11,3),inventoryCategory:"all",inventorySelected:"bread",esc:String,numberText:String,attrNames:{health:"Здоровье"}});
 assert.equal(selected,"bread");for(const s of ['data-inv-category="all"','data-inv-item="bread"','tes-item-icon','tes-item-count','×3','data-do="consume-bread"','data-do="favorite:bread"','data-do="discard:bread"','Избранное'])assert.ok(html.includes(s),s);
});
test("polish styles and live dialog notices are wired without replacing navigation",()=>{
 const app=read("public/app.js"),css=read("public/styles/interface-polish.css");
 assert.ok(read("public/style.css").includes('@import url("/styles/interface-polish.css");'));
 assert.ok(app.includes('id="dialog-notice" role="status" hidden'));
 assert.ok(app.includes('copy.textContent=message'));
 assert.ok(css.includes('grid-template-columns:repeat(6,minmax(0,1fr))'));
 assert.ok(css.includes('prefers-reduced-motion'));
 const trade=read("public/ui/market-view.js");assert.ok(trade.includes("trade-action"));assert.ok(trade.includes("Золото торговца"));assert.ok(read("public/ui/dialogs.js").includes('id="market-results"'));assert.ok(read("public/styles/trade.css").includes("trade-modal"));
});
