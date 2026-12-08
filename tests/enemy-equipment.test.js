import test from "node:test";
import assert from "node:assert/strict";
import {enemyEquipment,equipmentSummary,equipmentTypes} from "../public/enemy-equipment.js";
import {enemyTypes,ENEMY_CYCLE} from "../public/data/enemies.js";
import {equipment} from "../public/settlements.js";
import {goods} from "../public/world.js";
import {generateEnemyPopulation,roomEnemyPopulation,enemyPopulationSnapshot} from "../src/game/enemy-population.js";
import {encounterLoot} from "../src/game/enemy-loot.js";
import {createHero} from "../src/game.js";
const t=Date.UTC(2026,11,3);
test("all species receive stable catalogue-valid, level-gated equipment or materials",()=>{
 assert.deepEqual([...equipmentTypes].sort(),Object.keys(enemyTypes).sort());
 for(const e of Object.values(enemyTypes))for(let level=e.min;level<=e.max;level++){
  const m={id:"test:"+e.id+":"+level,type:e.id,level},a=enemyEquipment(m);
  assert.deepEqual(a,enemyEquipment(m));
  assert.equal(a.tier,level<6?0:level<12?1:level<18?2:3);
  assert.ok(Object.keys(a.possessions).length);
  for(const [slot,id] of Object.entries(a.equipped)){assert.equal(equipment[id]?.slot,slot);assert.ok(goods.some(g=>g.id===id));}
  assert.equal(equipmentSummary(a).length,Object.keys(a.equipped).length);
  if(["dwemer","spriggan","troll","frosttroll","spider","giant","wolf","skeleton","bear","sabercat","icewraith"].includes(e.id))assert.deepEqual(a.equipped,{});
  else assert.ok(a.equipped.body);
 }
});
test("outside and dungeon members have the same generated equipment on repeat snapshots",()=>{
 const p=generateEnemyPopulation(t),members=p.groups.flatMap(g=>g.members);
 assert.ok(members.length>0);for(const m of members)assert.deepEqual(m.loadout.equipped,enemyEquipment(m).equipped);
 const room="dungeon:bleakfalls:0",a=roomEnemyPopulation(room,t),b=roomEnemyPopulation(room,t+100);
 assert.deepEqual(a,b);assert.ok(a.members.length);
 const h=createHero("Путник",0);h.interior={building:room};
 const packet=enemyPopulationSnapshot(h,t);
 for(const m of packet.room.members){assert.ok(m.loadout);assert.ok(!Object.hasOwn(m,"possessions"));}
 assert.notEqual(generateEnemyPopulation(t+ENEMY_CYCLE).epoch,p.epoch);
});
test("gear loot is deterministic, bounded and does not change legacy reward records",()=>{
 let found=false;
 for(let i=0;i<200;i++){
  const m={id:"test:bandit:"+i,type:"bandit",level:10},a=enemyEquipment(m);
  const loaded={...m,loadout:a},baseline={...m,loadout:{version:a.version,equipped:{}}},ids=[1,2,3],first=encounterLoot(loaded,ids,1);
  if(first.rarity!=="common"){assert.ok(Object.values(a.equipped).includes(Object.keys(first.items)[0]));found=true;}
  else assert.deepEqual(first,encounterLoot(baseline,ids,1));
  assert.deepEqual(first,encounterLoot(loaded,ids,1));
  for(const me of [2,3])assert.deepEqual(encounterLoot(loaded,ids,me),encounterLoot(baseline,ids,me));
  assert.equal(ids.map(me=>encounterLoot(loaded,ids,me)).reduce((n,r)=>n+Object.values(r.items).reduce((a,b)=>a+b,0),0),3);
 }
 assert.ok(found);
});
