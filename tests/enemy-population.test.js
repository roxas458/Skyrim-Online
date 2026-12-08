import test from "node:test";import assert from "node:assert/strict";
import {generateEnemyPopulation,enemyPopulationSnapshot} from "../src/game/enemy-population.js";
import {enemyTypes,ENEMY_CYCLE} from "../public/data/enemies.js";
import {races,cities,validPoint,distance,goods,pointOf,location} from "../public/world.js";
import {sites} from "../public/locations.js";
import {inhabitedLocations} from "../public/location-development.js";
import {createHero} from "../src/game.js";
import {enemyDirectory,enemySiteMarkup} from "../public/ui/enemy-view.js";
import {openDB} from "../src/sqlite.js";
import {snapshot} from "../src/api.js";
const t=Date.UTC(2026,11,3);
test("server population is deterministic within one epoch and rotates IDs at next epoch",()=>{
 const a=generateEnemyPopulation(t),b=generateEnemyPopulation(t+1000);
 assert.deepEqual(a,b);assert.ok(a.siteCount>=80&&a.roadCount>0);assert.equal(a.total,a.groups.flatMap(g=>g.members).length);
 const next=generateEnemyPopulation(t+ENEMY_CYCLE);assert.notEqual(a.epoch,next.epoch);const ids=new Set(a.groups.flatMap(g=>g.members.map(m=>m.id)));assert.ok(next.groups.every(g=>g.members.every(m=>!ids.has(m.id))));assert.equal(ids.size,a.total);
 assert.equal(Object.values(a.counts).reduce((a,b)=>a+b,0),a.total);
});
test("all humanoid races appear across epochs and special species keep their type",()=>{
 const found=new Set();for(let i=0;i<12;i++){const p=generateEnemyPopulation(t+i*ENEMY_CYCLE);for(const g of p.groups)for(const m of g.members){const e=enemyTypes[m.type];assert.ok(m.level>=e.min&&m.level<=e.max);if(e.kind==="humanoid"){assert.ok(Number.isInteger(m.race)&&races[m.race]);found.add(m.race);}else assert.equal(m.race,null);assert.ok(Object.keys(m.possessions).every(id=>goods.some(g=>g.id===id)));}}
 assert.equal(found.size,10);
 const p=generateEnemyPopulation(t);assert.ok(p.groups.find(g=>g.site==="avanch nzel".replaceAll(" ","")).members.every(m=>["dwemer","falmer"].includes(m.type)));assert.ok(p.groups.find(g=>g.site==="saarthal").members.every(m=>m.type==="draugr"));
});
test("population stays outside settlements and all anchors and members are valid",()=>{
 const a=generateEnemyPopulation(t),safe=new Set(inhabitedLocations.map(p=>p.id));for(const g of a.groups){assert.ok(g.road?g.site.startsWith("road-"):sites.some(p=>p.id===g.site));assert.ok(!safe.has(g.site));assert.ok(g.members.length>=1&&g.members.length<=3);for(const m of g.members){assert.ok(validPoint(m.position));assert.ok(distance(m.position,g.position)<.5);assert.ok(cities.every(c=>distance(c,m.position)>.75));}}
});
test("nearby snapshots agree for different heroes, hide possessions, and omit interiors",()=>{
 const h=createHero("Путник",0),b=createHero("Альвар",1);h.position=pointOf(location("bleakfalls"));b.position={...h.position};const a=enemyPopulationSnapshot(h,t),c=enemyPopulationSnapshot(b,t);assert.deepEqual(a,c);assert.ok(a.nearby.some(g=>g.site==="bleakfalls"));assert.ok(a.nearby.every(g=>g.members.every(m=>!Object.hasOwn(m,"possessions"))));h.interior={building:"whiterun-home"};assert.deepEqual(enemyPopulationSnapshot(h,t).nearby,[]);const btn=(n,k)=>n+":"+k;assert.ok(enemyDirectory(a,String,btn).includes("enemy-site:bleakfalls"));assert.ok(enemySiteMarkup(a,"bleakfalls",String,btn).includes("Уровень"));
});
test("world API exposes server population summary even before login",async()=>{const db=openDB(":memory:");try{const s=await snapshot(new Request("http://localhost/api/world"),db);assert.ok(s.enemyPopulation.siteCount>=80);assert.equal(s.enemyPopulation.nearby.length,0);}finally{db.close();}});
