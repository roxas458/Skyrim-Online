import test from "node:test";import assert from "node:assert/strict";
import {appearancePresets} from "../public/appearance-presets.js";
import {normalizeAppearance} from "../public/appearance.js";
import {creatorMarkup,creatorAppearance,presetGrid,hairGrid} from "../public/ui/creator.js";
import {createHero,act} from "../src/game.js";
test("all races and sexes have six distinct normalized presets",()=>{
 for(let race=0;race<10;race++)for(let sex=0;sex<2;sex++){const p=appearancePresets(race,sex);assert.equal(p.length,6);assert.equal(new Set(p.map(x=>JSON.stringify(x.appearance))).size,6);for(const x of p){assert.equal(x.appearance.sex,sex);assert.deepEqual(x.appearance,normalizeAppearance(x.appearance,race));}}
});
test("gallery renders all hairstyles and preset previews with unique SVG ids",()=>{
 const a=normalizeAppearance({},0),p=presetGrid(0,a,String),h=hairGrid(0,a,String);assert.equal((p.match(/data-creator-preset=/g)||[]).length,6);assert.equal((h.match(/data-creator-swatch="hair:/g)||[]).length,10);assert.ok(h.includes("hair9-skin"));
});
test("existing hero creator opens with saved appearance and separate form",()=>{
 const h=createHero("Рунар",7,{hair:4,eyes:2});const html=creatorMarkup(h);
 assert.ok(html.includes('id="appearance-form"'));assert.ok(html.includes("Сохранить облик"));assert.deepEqual(creatorAppearance(),h.appearance);
 assert.ok(creatorMarkup().includes('id="account-form"'));
});
test("cosmetic action preserves race, identity, progress and inventory",()=>{
 const h=createHero("Рунар",9);h.gold=123;h.xp=70;h.inventory.bread=3;const before={name:h.name,race:h.race,gold:h.gold,xp:h.xp,inventory:{...h.inventory},skills:{...h.skills}};
 act(h,{type:"change-appearance",race:0,name:"other",appearance:{hair:7,beard:5,sex:1}},720000);
 assert.equal(h.appearance.hair,7);assert.equal(h.appearance.beard,0);assert.equal(h.appearance.sex,1);
 for(const [k,v] of Object.entries(before))assert.deepEqual(h[k],v);
 assert.throws(()=>act(h,{type:"change-appearance",appearance:null},720000));
 act(h,{type:"travel",to:"riften"},720000);assert.throws(()=>act(h,{type:"change-appearance",appearance:{}},720001));
});
