import test from "node:test";
import assert from "node:assert/strict";
import {lootProfiles,enemySlot,recoveryUntil} from "../public/data/enemy-loot.js";
import {enemyTypes,ENEMY_CYCLE} from "../public/data/enemies.js";
import {goods} from "../public/world.js";
import {encounterLoot} from "../src/game/enemy-loot.js";
import {sharedEnemyAction,sharedPopulationSnapshot} from "../src/game/enemy-encounter-store.js";
import {roomEnemyPopulation} from "../src/game/enemy-population.js";
import {createHero} from "../src/game.js";
import {openDB} from "../src/sqlite.js";
import {buildingById} from "../public/interiors.js";
import {lootMarkup,recoveryMarkup} from "../public/ui/loot-view.js";
const end=Math.floor(Date.UTC(2026,11,3)/ENEMY_CYCLE)*ENEMY_CYCLE+ENEMY_CYCLE,t=end-10000,room="dungeon:bleakfalls:0",m=roomEnemyPopulation(room,t).members[0],id=m.id;
const read=(db,id)=>db.prepare("SELECT id,state,version,seen FROM users WHERE id=?").bind(id).first();
async function insert(db,name,member,now){const h=createHero(name,0);h.position={...buildingById(room).door};h.interior={building:room,position:{...member.position},move:null};return db.prepare("INSERT INTO users(handle,salt,password,state,seen) VALUES(?,?,?,?,?) RETURNING id,state,version,seen").bind(name,"salt","test",JSON.stringify(h),now).first();}
test("14 loot tables reference valid catalogue items, deterministic bounded shares",()=>{assert.deepEqual(Object.keys(lootProfiles).sort(),Object.keys(enemyTypes).sort());for(const [type,p] of Object.entries(lootProfiles)){for(const k of ["common","uncommon","rare"])assert.ok(p[k].every(id=>goods.some(g=>g.id===id)),type+" "+k);const member={id:"test:"+type,type,level:12};const ids=[1,2,3],rewards=ids.map(me=>encounterLoot(member,ids,me));assert.equal(rewards.reduce((n,r)=>n+r.gold,0),48);assert.ok(rewards.every(r=>Object.values(r.items).reduce((a,b)=>a+b,0)===1));assert.deepEqual(rewards[0],encounterLoot(member,ids,1));assert.equal(encounterLoot(member,ids,4),null);}});
test("completion and claims grant gold and item once, recovery persists across epoch",async()=>{const db=openDB(":memory:");try{
 let a=await insert(db,"Альвар",m,t),b=await insert(db,"Бренна",m,t);const start={type:"combat-enemy-start",enemy:id},claim={type:"combat-shared-claim",enemy:id};
 await sharedEnemyAction(db,a,start,t);a=await read(db,a.id);await sharedEnemyAction(db,b,start,t);b=await read(db,b.id);
 await sharedEnemyAction(db,a,{type:"combat-guard"},t);a=await read(db,a.id);
 const w=JSON.parse((await db.prepare("SELECT state FROM enemy_encounter_world WHERE id=?").bind(id).first()).state);w.points=2;await db.prepare("UPDATE enemy_encounter_world SET state=?,revision=revision+1 WHERE id=?").bind(JSON.stringify(w),id).run();
 const beforeB=JSON.parse(b.state);await sharedEnemyAction(db,b,{type:"combat-guard"},t+1000);b=await read(db,b.id);const afterB=JSON.parse(b.state),beforeA=JSON.parse(a.state);
 const rewardB=encounterLoot(m,[a.id,b.id],b.id);assert.equal(afterB.gold-beforeB.gold,rewardB.gold);for(const [item,n] of Object.entries(rewardB.items))assert.equal(afterB.inventory[item]-(beforeB.inventory[item]||0),n);
 await sharedEnemyAction(db,a,claim,t+1000);a=await read(db,a.id);const afterA=JSON.parse(a.state);assert.equal(afterA.gold-beforeA.gold,encounterLoot(m,[a.id,b.id],a.id).gold);assert.ok(afterA.lastEncounterLoot);await assert.rejects(sharedEnemyAction(db,a,claim,t+2000));
 const next=roomEnemyPopulation(room,end+1000).members[0];assert.equal(enemySlot(id),enemySlot(next.id));const c=await insert(db,"Селин",next,end+1000);
 const packet=await sharedPopulationSnapshot(db,JSON.parse(c.state),end+1000,[],c.id),recover=packet.room.members[0].respawnAt;assert.equal(recover,recoveryUntil(m,t+1000,end));assert.ok(recover>end+1000);await assert.rejects(sharedEnemyAction(db,c,{type:"combat-enemy-start",enemy:next.id},end+1000));
 const revived=roomEnemyPopulation(room,recover).members[0];const d=await insert(db,"Лорик",revived,recover);await sharedEnemyAction(db,d,{type:"combat-enemy-start",enemy:revived.id},recover);
 assert.ok(lootMarkup(afterA.lastEncounterLoot,String).includes("септимов"));assert.ok(recoveryMarkup(recover,end,String).includes("Восстановление"));
 }finally{db.close();}});
