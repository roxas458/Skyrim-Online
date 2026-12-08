import test from "node:test";
import assert from "node:assert/strict";
import {ATLAS_REVISION,atlasBounds,atlasProject,sourceCoordinates,legacyCoordinates,approximateCoordinates} from "../public/data/atlas-coordinates.js";
import {cities,location,nearbyLocation,validPoint,distance,worldPosition} from "../public/world.js";
import {sites} from "../public/locations.js";
import {buildingById} from "../public/interiors.js";
import {roadGraph} from "../public/roads.js";
import {createHero,act,arrive} from "../src/game.js";
import {migrateAtlas} from "../src/game/atlas-migration.js";
const all=[...cities,...sites],old=id=>{const r=legacyCoordinates.find(r=>r[0]===id);return {x:r[1],y:r[2]};};
test("178 source records use unpadded world projection; all 206 original IDs remain",()=>{
 assert.equal(sourceCoordinates.length,178);assert.equal(approximateCoordinates.length,28);assert.equal(all.length,348);
 assert.equal(approximateCoordinates.filter(r=>r[3]==="unverified").length,3);assert.equal(approximateCoordinates.filter(r=>r[3]==="fan").length,25);
 assert.deepEqual(new Set(all.filter(p=>p.atlasWave!==2).map(p=>p.id)),new Set(legacyCoordinates.map(r=>r[0])));
 assert.deepEqual(atlasProject(atlasBounds.minX,atlasBounds.maxY),{x:0,y:0});assert.deepEqual(atlasProject(atlasBounds.maxX,atlasBounds.minY),{x:100,y:100});
 for(const [id,source,x,y] of sourceCoordinates){const p=location(id);assert.equal(p.coordinateSource,source);assert.deepEqual({x:p.x,y:p.y},atlasProject(x,y));assert.ok(validPoint(p));}
 const river=location("riverwood");assert.ok(Math.abs(river.x-55.6703883)<1e-6&&Math.abs(river.y-67.2437923)<1e-6);
 for(const p of all)assert.equal(nearbyLocation(p)?.id,p.id);
 assert.ok(distance(location("meridia"),location("kilkreath"))<.75);
});
test("local geometry follows corrected anchors; road endpoints are exact",()=>{
 const b=buildingById("whiterun-shop");assert.ok(distance(b.door,location("whiterun"))<=.49);
 for(const e of roadGraph().edges){const a=roadGraph().nodes.get(e.a),b=roadGraph().nodes.get(e.b);assert.deepEqual(e.points[0],{x:a.x,y:a.y});assert.deepEqual(e.points.at(-1),{x:b.x,y:b.y});assert.ok(e.points.every(validPoint));}
});
test("legacy location and interior saves migrate once without changing possessions or progress",()=>{
 const h=createHero("Путник",0);delete h.atlasRevision;h.position=old("riverwood");h.gold=123;h.inventory.bread=3;h.discovered=["riverwood"];
 assert.ok(migrateAtlas(h,1000));assert.equal(nearbyLocation(h.position).id,"riverwood");assert.equal(h.atlasRevision,ATLAS_REVISION);assert.equal(h.gold,123);assert.deepEqual(h.inventory,{bread:3});assert.deepEqual(h.discovered,["riverwood"]);const copy=structuredClone(h);assert.equal(migrateAtlas(h,2000),false);assert.deepEqual(h,copy);
 delete h.atlasRevision;h.interior={building:"whiterun-shop",position:{x:50,y:80},move:null};h.position=old("whiterun");migrateAtlas(h,1000);assert.deepEqual(h.position,buildingById("whiterun-shop").door);assert.deepEqual(h.interior.position,{x:50,y:80});
});
test("legacy journeys retain end time, route target, gold, inventory and completed discovery",()=>{
 const h=createHero("Путник",0);delete h.atlasRevision;h.position=old("whiterun");h.journey={mode:"road",exact:false,to:"riverwood",from:old("whiterun"),target:old("riverwood"),path:[old("whiterun"),old("riverwood")],start:1000,end:200000};
 const gold=h.gold;migrateAtlas(h,50000);assert.equal(h.journey.end,200000);assert.equal(h.journey.start,50000);assert.deepEqual(h.journey.target,{x:location("riverwood").x,y:location("riverwood").y});assert.ok(validPoint(worldPosition(h,50000)));arrive(h,200000);assert.equal(nearbyLocation(h.position).id,"riverwood");assert.equal(h.gold,gold);assert.ok(h.discovered.includes("riverwood"));
});
