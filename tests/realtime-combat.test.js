import test from "node:test";
import assert from "node:assert/strict";
import {createHero,act,publicHero} from "../src/game.js";
import {advanceHeroClock} from "../src/game/hero-clock.js";
import {REALTIME_EPOCH,PULSE_INTERVAL,abilityDelay,realtimeTiming} from "../public/realtime-combat.js";
import {combatMarkup} from "../public/ui/combat-view.js";
import {magicState,spellById,tomeId} from "../public/spells.js";
import {roomEnemyPopulation} from "../src/game/enemy-population.js";
import {buildingById} from "../public/interiors.js";
import {sharedEnemyAction,sharedPopulationSnapshot,sharedCombatComplete} from "../src/game/enemy-encounter-store.js";
import {openDB} from "../src/sqlite.js";
const t=REALTIME_EPOCH+60000,btn=(n,k)=>n+":"+k;
function hero(){const h=createHero("Путник",0);h.inventory.ironSword=1;h.inventory.ironArmor=1;h.equipped={weapon:"ironSword",body:"ironArmor"};return h;}
const start=h=>act(h,{type:"combat-start",trial:"novice"},t);
test("new arena clock advances without player actions, with no immediate counter on progress",()=>{
 const h=hero();start(h);assert.equal(h.combat.mode,"realtime");assert.equal(h.combat.nextPulse,t+PULSE_INTERVAL);
 const health=h.vitals.health;
 act(h,{type:"combat-strike",points:999999,now:t+999999},t);
 assert.equal(h.vitals.health,health);assert.ok(h.combat.points>0);assert.equal(h.combat.readyAt,t+abilityDelay["combat-strike"]);
 assert.throws(()=>act(h,{type:"combat-strike"},t+1));
 const points=h.combat.points;let clock=advanceHeroClock(h,t+PULSE_INTERVAL,{persistVitals:false});
 assert.ok(clock.combatTick);clock.commit();assert.ok(h.vitals.health<health);assert.equal(h.combat.points,points);
 assert.equal(h.combat.pulses,1);const after=h.vitals.health;
 assert.equal(advanceHeroClock(h,t+PULSE_INTERVAL,{persistVitals:false}).combatTick,false);assert.equal(h.vitals.health,after);
 assert.equal(publicHero(h,t+PULSE_INTERVAL).combat.mode,"realtime");
});
test("timed guard, recovery, bounded progress streak, reload and server-owned timing",()=>{
 const a=hero(),b=hero();start(a);start(b);
 act(a,{type:"combat-guard"},t+2000);assert.equal(a.combat.points,a.combat.maxPoints);
 advanceHeroClock(a,t+PULSE_INTERVAL);advanceHeroClock(b,t+PULSE_INTERVAL);
 assert.ok(a.vitals.health>b.vitals.health);
 assert.equal(a.combat.events.at(-1).kind,"guard");
 const h=hero();start(h);act(h,{type:"combat-strike"},t);act(h,{type:"combat-strike"},t+900);
 assert.equal(h.combat.combo,2);
 const reload=JSON.parse(JSON.stringify(h));assert.deepEqual(reload.combat,h.combat);
 const timing=realtimeTiming(reload.combat,t+1000);assert.ok(timing.pulse>0&&timing.ready>0);
 const html=combatMarkup(reload,[],t+1000,String,btn);assert.ok(html.includes("data-combat-countdown"));assert.ok(html.includes("combat-ability"));assert.ok(html.includes("Магия"));
 reload.vitals.stamina=10;act(reload,{type:"combat-recover"},t+1800);assert.ok(reload.vitals.stamina>10);
 assert.ok(reload.combat.events.length<=6);
 advanceHeroClock(reload,t+40000);assert.equal(reload.combat.status,"ended");assert.ok(reload.vitals.health>=1);assert.equal(reload.combatWins||0,0);
});
test("fantasy spells use the same elapsed clock and successful training is rewarded exactly once",()=>{
 const h=hero(),spell=spellById("flames");h.skills[spell.school]=Math.max(h.skills[spell.school],spell.required);h.inventory[tomeId(spell)]=1;
 act(h,{type:"read-tome",item:tomeId(spell)},t);
 h.spells={...magicState(h),right:spell.id};start(h);
 const health=h.vitals.health,magic=h.vitals.magicka,xp=h.xp;
 act(h,{type:"spell-cast",hand:"right"},t);assert.ok(h.vitals.magicka<magic);assert.equal(h.vitals.health,health);
 assert.throws(()=>act(h,{type:"spell-cast",hand:"right"},t+1));
 h.combat.points=1;act(h,{type:"combat-strike"},t+1100);
 assert.equal(h.combat.status,"won");assert.equal(h.xp,xp+12);assert.throws(()=>act(h,{type:"combat-strike"},t+2200));assert.equal(h.xp,xp+12);
});
test("shared real-time encounter progress persists atomically and rewards remain single-claim",async()=>{
 const db=openDB(":memory:");try{
 const room="dungeon:bleakfalls:0",member=roomEnemyPopulation(room,t).members[0],id=member.id;
 async function insert(name){const h=hero();h.name=name;h.position={...buildingById(room).door};h.interior={building:room,position:{...member.position},move:null};return db.prepare("INSERT INTO users(handle,salt,password,state,seen) VALUES(?,?,?,?,?) RETURNING id,state,version,seen").bind(name,"salt","test",JSON.stringify(h),t).first();}
 const read=id=>db.prepare("SELECT id,state,version,seen FROM users WHERE id=?").bind(id).first();
 let a=await insert("Первый"),b=await insert("Второй");
 for(const r of [a,b])await sharedEnemyAction(db,r,{type:"combat-enemy-start",enemy:id},t);
 a=await read(a.id);b=await read(b.id);
 assert.equal(JSON.parse(a.state).combat.mode,"realtime");
 await sharedEnemyAction(db,a,{type:"combat-strike"},t);a=await read(a.id);
 const w=JSON.parse((await db.prepare("SELECT state FROM enemy_encounter_world WHERE id=?").bind(id).first()).state);
 assert.ok(w.points<w.maxPoints);assert.ok(w.contributors.includes(a.id));
 w.points=1;await db.prepare("UPDATE enemy_encounter_world SET state=?,revision=revision+1 WHERE id=?").bind(JSON.stringify(w),id).run();
 await sharedEnemyAction(db,b,{type:"combat-strike"},t+1000);b=await read(b.id);
 assert.equal(JSON.parse(b.state).combat.status,"won");
 const prior=JSON.parse(a.state),health=prior.vitals.health;assert.ok(await sharedCombatComplete(db,prior,t+4000));
 assert.equal(advanceHeroClock(prior,t+4000,{skipCombat:true}).combatTick,false);assert.equal(prior.vitals.health,health);
 await sharedEnemyAction(db,a,{type:"combat-shared-claim",enemy:id},t+1000);a=await read(a.id);
 assert.equal(JSON.parse(a.state).combat.status,"won");
 await assert.rejects(sharedEnemyAction(db,a,{type:"combat-shared-claim",enemy:id},t+2000));
 }finally{db.close();}
});
