import test from "node:test";
import assert from "node:assert/strict";
import {newAtlasRows,newAtlasPoints} from "../public/data/atlas-expansion-2.js";
import {atlasProject,ATLAS_REVISION,sourceCoordinates,legacyCoordinates} from "../public/data/atlas-coordinates.js";
import {sites,site,siteTypes,canSurveySite} from "../public/locations.js";
import {cities,location,nearbyLocation,validPoint,distance,goods,pointOf} from "../public/world.js";
import {atlasMatches,visibleAtlasPins} from "../public/atlas-detail.js";
import {localProfile,localRooms} from "../public/location-development.js";
import {npcs} from "../public/npcs.js";
import {createHero,act,arrive} from "../src/game.js";
const all=[...cities,...sites],oldIds=new Set(legacyCoordinates.map(r=>r[0])),t=720000;
test("142 appended sites have unique source-backed coordinates, all holds and valid gameplay types",()=>{
 assert.equal(newAtlasRows.length,142);assert.equal(newAtlasPoints.length,142);assert.equal(all.length,348);assert.equal(sites.length,339);assert.equal(ATLAS_REVISION,2);
 assert.equal(new Set(all.map(p=>p.id)).size,348);assert.equal(new Set(newAtlasPoints.map(p=>p.hold)).size,9);
 assert.equal(all.filter(p=>p.coordinateStatus==="source").length,320);assert.equal(sourceCoordinates.length,178);
 for(const [id,name,hold,type,x,y,nameEn] of newAtlasRows){
  const p=site(id);assert.ok(!oldIds.has(id));assert.equal(p.name,name);assert.equal(p.nameEn,nameEn);assert.equal(p.hold,hold);assert.ok(siteTypes[type]);assert.equal(p.type,type);
  assert.deepEqual(pointOf(p),atlasProject(x,y));assert.ok(validPoint(p));assert.equal(nearbyLocation(p)?.id,id);
  assert.ok(all.every(q=>q.id===id||distance(p,q)>=.8-1e-10));
  assert.ok(localProfile(id));assert.equal(p.exteriorOnly,!localProfile(id).room);assert.ok(p.resource?goods.some(g=>g.id===p.resource):canSurveySite(p));
 }
 assert.equal(localRooms.length,233);assert.equal(npcs.length,543);
});
test("new sites use existing authoritative travel, one-time survey and resource cooldown",()=>{
 const h=createHero("Путник",0);h.gold=100;let now=t;
 for(const id of ["fort-greenwall","merryfair-farm","sanuarach-mine","the-lady-stone"]){
  const p=site(id),action={type:p.resource?"site-work":"survey",site:id};
  assert.throws(()=>act(h,action,now));act(h,{type:"travel",to:id},now);now=h.journey.end;assert.ok(arrive(h,now));assert.equal(nearbyLocation(h.position)?.id,id);assert.ok(h.discovered.includes(id));
  const before=p.resource?(h.inventory[p.resource]||0):h.gold;
  act(h,action,now);assert.equal(p.resource?h.inventory[p.resource]:h.gold,before+(p.resource?1:10));
  assert.throws(()=>act(h,action,now+1));h.vitals.stamina=h.vitals.maxStamina||100;now+=60000;
 }
});
test("search and decluttering include new sites without changing their source position",()=>{
 assert.ok(atlasMatches("Fort Greenwall").some(p=>p.id==="fort-greenwall"));assert.ok(atlasMatches("Форт Гринвол","fort","riften").some(p=>p.id==="fort-greenwall"));
 const entries=[...cities.map(c=>({...c,type:"capital"})),...sites],v={width:1000,height:821,zoom:1,fieldWidth:1000,fieldHeight:821};
 assert.ok(visibleAtlasPins(entries,v,{selected:"castle-volkihar"}).has("castle-volkihar"));
});
test("bucket index equals brute-force nearest anchor across map, site boundaries and ties",()=>{
 const brute=point=>{let best=null,min=.75;for(const p of all){const d=distance(p,point);if(d<=min&&(!best||d<min)){best=p;min=d;}}return best;};
 for(let x=2;x<=98;x+=1.3)for(let y=2;y<=98;y+=1.7){const p={x,y};assert.equal(nearbyLocation(p)?.id,brute(p)?.id);}
 for(const p of all)for(const dx of [-.75,-.3,0,.3,.75])for(const dy of [-.75,0,.75]){const q={x:p.x+dx,y:p.y+dy};assert.equal(nearbyLocation(q)?.id,brute(q)?.id);}
});
