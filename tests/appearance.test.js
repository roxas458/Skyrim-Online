import test from "node:test";import assert from "node:assert/strict";
import {options,normalizeAppearance,randomAppearance,defaultAppearance} from "../public/appearance.js";
import {avatarSvg} from "../public/art/avatar.js";
import {createHero} from "../src/game.js";
import {creatorMarkup,creatorAppearance} from "../public/ui/creator.js";
test("appearance fields are constrained and cannot inject arbitrary markup",()=>{const a=normalizeAppearance({sex:1,hair:99,eyes:"<script>",skin:-1,beard:5},9);assert.equal(a.sex,1);assert.equal(a.hair,defaultAppearance.hair);assert.equal(a.eyes,defaultAppearance.eyes);assert.equal(a.beard,0);assert.equal(Object.keys(a).length,Object.keys(options).length);assert.ok(!avatarSvg(0,{hairColor:"<script>"}).includes("<script>"));});
test("all races and both sexes render, different options change illustration",()=>{for(let race=0;race<10;race++)for(let sex=0;sex<2;sex++){const a={sex,hair:4,eyes:3,face:4};assert.ok(avatarSvg(race,a).startsWith("<svg"));assert.notEqual(avatarSvg(race,a),avatarSvg(race,{...a,eyes:1}));}assert.notEqual(avatarSvg(0,{sex:0}),avatarSvg(0,{sex:1}));assert.notEqual(avatarSvg(0,{hair:0}),avatarSvg(0,{hair:2}));});
test("random choices remain in range and saved hero preserves appearance",()=>{const a=randomAppearance(3,()=>.8);const h=createHero("Путник",3,a);assert.deepEqual(JSON.parse(JSON.stringify(h)).appearance,a);assert.deepEqual(createHero("Друг",0).appearance,normalizeAppearance({},0));});
test("creator form starts with race and includes account fields",()=>{const html=creatorMarkup();assert.ok(html.includes('id="account-form"'));assert.ok(html.includes('name="password"'));assert.ok(html.includes('id="creator-avatar"'));assert.deepEqual(creatorAppearance(),normalizeAppearance({},0));});

test("each appearance category has visible alternatives and all races differ",()=>{
 assert.equal(new Set(Array.from({length:10},(_,race)=>avatarSvg(race,{}))).size,10);
 for(const race of [0,8,9])for(const [key,values] of Object.entries(options)){
  if(race===9&&key==="beard")continue;
  const variants=new Set(values.map((_,i)=>avatarSvg(race,{...defaultAppearance,[key]:i})));
  assert.equal(variants.size,values.length,key+" race "+race);
 }
});
