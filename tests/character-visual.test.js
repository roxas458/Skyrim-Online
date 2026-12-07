import test from "node:test";import assert from "node:assert/strict";
import {avatarSvg} from "../public/art/avatar.js";
import {shade} from "../public/art/portrait-materials.js";
import {creatorMarkup,creatorAppearance,previewLights} from "../public/ui/creator.js";
test("vector material shading clamps color channels",()=>{assert.equal(shade("#123456",0),"#123456");assert.equal(shade("#123456",1),"#ffffff");assert.equal(shade("#123456",-1),"#000000");});
test("all races render with defined, unique local paint and clip references",()=>{
 for(let race=0;race<10;race++)for(let hair=0;hair<10;hair++){
  const svg=avatarSvg(race,{hair},"test"+race+"x"+hair),ids=[...svg.matchAll(/\bid="([^"]+)"/g)].map(m=>m[1]);
  assert.equal(ids.length,new Set(ids).size);
  for(const [,ref] of svg.matchAll(/url\(#([^)]*)\)/g))assert.ok(ids.includes(ref),ref);
  assert.ok(svg.includes("avatar-eyes"));assert.ok(svg.includes("-weave"));
 }
});
test("lighting and motion controls are preview-only and do not alter saved cosmetics",()=>{
 const html=creatorMarkup();assert.equal(previewLights.length,3);assert.ok(html.includes('data-creator="light"'));assert.ok(html.includes('data-creator="motion"'));assert.equal(Object.hasOwn(creatorAppearance(),"light"),false);assert.equal(Object.hasOwn(creatorAppearance(),"motion"),false);
});
