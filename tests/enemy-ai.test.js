import test from "node:test";import assert from "node:assert/strict";
import {generateEnemyPopulation,enemyPopulationSnapshot} from "../src/game/enemy-population.js";
import {enemyActivity,activityRadius,activityPoints,ambientPositions} from "../src/game/enemy-ai.js";
import {enemyActivities,activityProfiles} from "../public/data/enemy-behavior.js";
import {enemyTypes,ENEMY_CYCLE} from "../public/data/enemies.js";
import {cities,distance,validPoint,location,pointOf} from "../public/world.js";
import {sites} from "../public/locations.js";
import {createHero} from "../src/game.js";
import {enemySiteMarkup} from "../public/ui/enemy-view.js";
const t=Date.UTC(2026,11,3);
test("each of the 14 enemy types has an activity profile; identity stays stable during movement",()=>{
 assert.deepEqual(Object.keys(activityProfiles).sort(),Object.keys(enemyTypes).sort());
 const p=generateEnemyPopulation(t),g=p.groups.find(g=>g.site==="bleakfalls"),m=g.members[0];const a=enemyActivity(g,m,t),b=enemyActivity(g,m,t+80000);
 assert.notDeepEqual(a.position,b.position);assert.equal(generateEnemyPopulation(t+80000).groups.find(x=>x.site===g.site).members[0].id,m.id);
 assert.deepEqual(enemyActivity(g,m,t+80000),b);assert.ok(enemyActivities[a.activity]);
});
test("activity positions remain in bounds, within the anchor radius and outside inhabited areas",()=>{
 const protectedPlaces=[...cities,...sites.filter(p=>["village","farm","mine","mill","stronghold","dock"].includes(p.type))];
 for(const g of generateEnemyPopulation(t).groups)for(const m of g.members){for(const p of activityPoints(g,m)){assert.ok(validPoint(p));assert.ok(distance(p,g.position)<=activityRadius(g)+1e-8);}
  for(let i=0;i<8;i++){const p=enemyActivity(g,m,t+i*7000).position;assert.ok(validPoint(p));assert.ok(distance(p,g.position)<=.38+1e-8);if(activityRadius(g)>0)assert.ok(protectedPlaces.every(q=>distance(p,q)>.75));}}
});
test("nearby presence changes only awareness, not location or movement; absent players do not affect state",()=>{
 const g=generateEnemyPopulation(t).groups.find(g=>g.site==="bleakfalls"),m=g.members[0],a=enemyActivity(g,m,t);
 const b=enemyActivity(g,m,t,[a.position]);assert.equal(b.activity,"aware");assert.deepEqual(a.position,b.position);assert.deepEqual(enemyActivity(g,m,t,[{x:2,y:2}]),a);
 assert.deepEqual(ambientPositions([{position:a.position,interior:{building:"whiterun-home"}}],t),[]);
});
test("two clients see identical activity and positions given the same public world roster",()=>{
 const a=createHero("Путник",0),b=createHero("Альвар",1);a.position=pointOf(location("bleakfalls"));b.position={...a.position};
 const x=enemyPopulationSnapshot(a,t,[a,b]),y=enemyPopulationSnapshot(b,t,[b,a]);assert.deepEqual(x,y);assert.equal(x.sampledAt,t);
 const g=x.nearby.find(g=>g.site==="bleakfalls");assert.ok(g.members.every(m=>m.activity==="aware"));assert.ok(g.members.every(m=>!Object.hasOwn(m,"possessions")));
 const markup=enemySiteMarkup(x,g.site,String,(n,k)=>n+":"+k);assert.ok(markup.includes("Замечает путников"));
});
test("movement is continuous at slot boundaries and resting changes with world time",()=>{
 const p=generateEnemyPopulation(t),g=p.groups.find(g=>g.members.some(m=>m.type==="bandit")),m=g.members.find(m=>m.type==="bandit");
 for(let i=1;i<200;i++){const time=t+i*1000;assert.ok(distance(enemyActivity(g,m,time).position,enemyActivity(g,m,time+1).position)<.001);}
 const states=new Set(Array.from({length:120},(_,i)=>enemyActivity(g,m,t+i*6000).activity));assert.ok(states.has("roaming"));assert.ok(states.size>1);
});
