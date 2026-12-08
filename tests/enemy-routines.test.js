import test from "node:test";
import assert from "node:assert/strict";
import {generateEnemyPopulation,currentEnemy,enemyPopulationSnapshot} from "../src/game/enemy-population.js";
import {enemyActivity,activityRadius} from "../src/game/enemy-ai.js";
import {ENEMY_ROUTINE_EPOCH} from "../src/game/enemy-routines.js";
import {enemyTypes,ENEMY_CYCLE} from "../public/data/enemies.js";
import {enemyActivities} from "../public/data/enemy-behavior.js";
import {validPoint,distance,cities} from "../public/world.js";
import {sites} from "../public/locations.js";
import {enemySiteMarkup} from "../public/ui/enemy-view.js";
import {createHero} from "../src/game.js";
const E=ENEMY_ROUTINE_EPOCH,H=60000,D=24*H;
test("all exterior archetypes follow deterministic bounded routines without changing identity",()=>{
 const seen=new Set(),actions=new Set(),protectedPlaces=[...cities,...sites.filter(p=>["village","farm","mine","mill","stronghold","dock"].includes(p.type))];
 for(const t of [E+7*H+20000,E+12*H+20000,E+19*H+20000,E+23*H+20000,E+D+10*H+20000]){
  const pop=generateEnemyPopulation(t);
  for(const g of pop.groups)for(const m of g.members){
   const a=enemyActivity(g,m,t);seen.add(m.type);actions.add(a.routine.activity);
   assert.ok(enemyActivities[a.activity]&&enemyActivities[a.routine.activity]);assert.ok(validPoint(a.position)&&validPoint(a.routine.destination));
   assert.ok(distance(a.position,g.position)<=activityRadius(g)+1e-8);
   if(activityRadius(g)>0)assert.ok(protectedPlaces.every(q=>distance(a.position,q)>.75));
   assert.deepEqual(a,enemyActivity(g,m,t));
   assert.ok(distance(a.position,enemyActivity(g,m,t+1).position)<.001);
  }
  assert.equal(pop.total,pop.groups.reduce((n,g)=>n+g.members.length,0));
 }
 assert.ok(seen.size>=15);assert.ok(actions.has("meal")&&actions.has("resting")&&actions.has("study")&&actions.has("shelter"));
});
test("shared camp dialogue has two actual participants and does not change encounter rules",()=>{
 let found=null;
 for(let d=0;d<6&&!found;d++)for(let h=6;h<22&&!found;h+=4){
  const t=E+d*D+h*H+25000,pop=generateEnemyPopulation(t);
  for(const g of pop.groups){
   const m=g.members.find(m=>enemyActivity(g,m,t).routine.conversation);
   if(!m)continue;
   found={g,m,t};break;
  }
 }
 assert.ok(found);const {g,m,t}=found,a=enemyActivity(g,m,t),partner=g.members.find(n=>n.id===a.routine.conversation.partner),b=enemyActivity(g,partner,t);
 assert.ok(partner);assert.equal(a.routine.conversation.id,b.routine.conversation.id);assert.equal(a.routine.conversation.line,b.routine.conversation.line);assert.equal(a.routine.conversation.speaker,b.routine.conversation.speaker);
 assert.equal(b.routine.conversation.partner,m.id);
 const nearby=enemyActivity(g,m,t,[a.position]);assert.equal(nearby.activity,"aware");assert.deepEqual(nearby.position,a.position);assert.deepEqual(nearby.routine,a.routine);
 const hero=createHero("Путник",0);hero.position={...a.position};
 const snap=enemyPopulationSnapshot(hero,t,[hero]),member=snap.nearby.find(x=>x.site===g.site).members.find(x=>x.id===m.id);
 assert.deepEqual(member.position,currentEnemy(m.id,t).member.position);assert.ok(!Object.hasOwn(member,"possessions"));
 assert.ok(enemySiteMarkup(snap,g.site,String,(n,k)=>n+":"+k).includes("Разговор с"));
});
test("hour boundary paths are continuous inside an epoch, and historical motion is retained",()=>{
 const start=E+2*H;const p=generateEnemyPopulation(start),g=p.groups.find(g=>g.members.some(m=>enemyTypes[m.type].kind==="humanoid")),m=g.members.find(m=>enemyTypes[m.type].kind==="humanoid");
 for(let i=1;i<12;i++){
  const t=start+i*H;if(t%ENEMY_CYCLE===0)continue;
  assert.ok(distance(enemyActivity(g,m,t-1).position,enemyActivity(g,m,t).position)<.001);
 }
 assert.equal(enemyActivity(g,m,E-1).routine,undefined);
});
