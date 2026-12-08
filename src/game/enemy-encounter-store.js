import {enemySlot,recoveryUntil} from "../../public/data/enemy-loot.js";
import {grantEncounterLoot,encounterLoot} from "./enemy-loot.js";
import {act} from "../game.js";
import {advanceHeroClock} from "./hero-clock.js";
import {recordOnline} from "./statistics.js";
import {check,log} from "./core.js";
import {currentEnemy,enemyPopulationSnapshot} from "./enemy-population.js";
import {enemyChallengeProfile,enemyChallengeDone,canStartEnemyChallenge} from "../../public/enemy-challenges.js";
const q=(db,sql,...args)=>db.prepare(sql).bind(...args);
const actions=new Set(["combat-strike","combat-power","combat-guard","combat-recover","combat-leave","spell-cast","spell-equip"]);
export function usesSharedEncounter(h,a){return a.type==="combat-enemy-start"||a.type==="combat-shared-claim"||(h.combat?.shared&&h.combat.status==="active"&&actions.has(a.type));}
function summary(r,me){const s=JSON.parse(r.state);return {id:r.id,revision:Number(r.revision),points:s.points,maxPoints:s.maxPoints,contributors:s.contributors.length,contributed:s.contributors.includes(me),claimed:s.claimed.includes(me),complete:s.points===0,respawnAt:s.respawnAt||null,reward:s.points===0&&s.member&&s.contributors.includes(me)?encounterLoot(s.member,s.contributors,me):null};}
function cooldowns(rows,now){const map=new Map();for(const r of rows){const s=JSON.parse(r.state);if(s.slot&&s.points===0&&s.respawnAt>now)map.set(s.slot,Math.max(map.get(s.slot)||0,s.respawnAt));}return map;}
export async function sharedCombatComplete(db,h,now){
 const s=h?.combat;if(!s?.shared||s.status!=="active"||s.mode!=="realtime"||s.until<=now)return false;
 const r=await q(db,"SELECT state FROM enemy_encounter_world WHERE id=? AND ends>?",s.enemy.id,now).first();
 return !!r&&JSON.parse(r.state).points===0;
}
export async function sharedPopulationSnapshot(db,hero,now,visitors,me){
 const p=enemyPopulationSnapshot(hero,now,visitors);if(!hero)return p;
 const ids=new Set([...p.nearby,...(p.room?[p.room]:[])].flatMap(g=>g.members.map(m=>m.id)));
 if(hero.combat?.shared&&hero.combat.status==="active"&&hero.combat.until>now)ids.add(hero.combat.enemy.id);
 const rows=(await q(db,"SELECT id,revision,state FROM enemy_encounter_world WHERE ends>?",now).all()).results;
 const by=new Map(rows.filter(r=>ids.has(r.id)).map(r=>[r.id,summary(r,me)])),cool=cooldowns(rows,now);
 const annotate=g=>({...g,members:g.members.map(m=>({...m,shared:by.get(m.id)||null,respawnAt:cool.get(enemySlot(m.id))||null}))});
 return {...p,nearby:p.nearby.map(annotate),room:p.room?annotate(p.room):null,active:hero.combat?.until>now?by.get(hero.combat?.enemy?.id)||null:null};
}
export async function sharedEnemyAction(db,row,a,now){
 const h=JSON.parse(row.state),wasShared=usesSharedEncounter(h,a),skipCombat=await sharedCombatComplete(db,h,now);advanceHeroClock(h,now,{skipCombat});const s=h.combat,me=row.id;
 const starting=a.type==="combat-enemy-start",claim=a.type==="combat-shared-claim";
 check(wasShared,"Неизвестная общая встреча.",409);
 if(!starting&&!claim&&s?.status!=="active"){
  recordOnline(h,row.seen,now);
  const r=await q(db,"UPDATE users SET state=?,version=version+1,seen=? WHERE id=? AND version=?",JSON.stringify(h),now,me,row.version).run();
  check(r.meta.changes===1,"Состояние изменилось.",409);return {hero:h};
 }
 // Legacy personal encounters remain personal. An expired shared session can always be closed.
 if(!starting&&!claim&&now>=s.until){
  check(a.type==="combat-leave"||a.type==="combat-strike"||a.type==="combat-power"||a.type==="combat-guard"||a.type==="combat-recover","Встреча завершилась. Выйди из неё.",409);
  act(h,a,now);recordOnline(h,row.seen,now);
  const r=await q(db,"UPDATE users SET state=?,version=version+1,seen=? WHERE id=? AND version=?",JSON.stringify(h),now,me,row.version).run();
  check(r.meta.changes===1,"Состояние изменилось.",409);return {hero:h};
 }
 const id=starting||claim?a.enemy:s.enemy.id;
 const e=currentEnemy(id,now,h.interior?.building||null);check(e,"Встреча больше не доступна.",409);
 const profile=enemyChallengeProfile(e.member),slot=enemySlot(id);
 if(starting){const rows=(await q(db,"SELECT id,state FROM enemy_encounter_world WHERE ends>? AND id<>?",now,id).all()).results;check(!(cooldowns(rows,now).get(slot)>now),"Существо ещё восстанавливается.",409);}
 if(starting){act(h,a,now);h.combat.shared=true;}
 if(claim){
  check(!s||s.status!=="active"||(s.shared&&s.enemy.id===id),"Сначала покинь другую встречу.",409);
  const probe={...h,combat:null};
  check(canStartEnemyChallenge(probe,e.member,e.epoch,now),"Подойди к месту встречи. Награда уже получена или недоступна.",409);
 }
 await q(db,"DELETE FROM enemy_encounter_world WHERE ends<=?",now).run();
 if(starting)await q(db,"INSERT OR IGNORE INTO enemy_encounter_world(id,ends,revision,state) VALUES(?,?,0,?)",id,e.until,JSON.stringify({points:profile.points,maxPoints:profile.points,contributors:[],claimed:[],slot})).run();
 const current=await q(db,"SELECT revision,state FROM enemy_encounter_world WHERE id=? AND ends>?",id,now).first();
 check(current,"Общая встреча не начата.",409);
 const world=JSON.parse(current.state);world.slot||=slot;
 if(starting){
  check(world.points>0&&!world.claimed.includes(me),"Общая встреча уже завершена.",409);
  h.combat.points=world.points;h.combat.maxPoints=world.maxPoints;
 }else if(claim){
  check(world.points===0&&world.contributors.includes(me)&&!world.claimed.includes(me)&&!enemyChallengeDone(h,id,e.epoch),"Награда доступна только участникам, внесшим вклад.",409);
  if(h.enemyChallenges?.epoch!==e.epoch)h.enemyChallenges={epoch:e.epoch,completed:[]};
  h.enemyChallenges.completed.push(id);h.enemyChallengeWins=(h.enemyChallengeWins||0)+1;h.xp+=profile.xp;
  if(s?.shared&&s.enemy.id===id){s.status="won";s.points=0;s.finishedAt=now;s.readyAt=now;s.last="Общая встреча завершена.";}
  grantEncounterLoot(h,world.member||{id:e.member.id,type:e.member.type,name:e.member.name,level:e.member.level},world.contributors,me,now);
  world.claimed.push(me);log(h,now,"Общая встреча завершена: "+e.member.name);
 }else{
  check(world.points>0||a.type==="combat-leave","Общая встреча завершена. Получи награду или выйди.",409);
  s.points=world.points;s.maxPoints=world.maxPoints;
  act(h,a,now,{skipCombat:world.points===0});
  if(h.combat.points<world.points){
   if(!world.contributors.includes(me)){check(world.contributors.length<32,"Достигнут предел участников встречи.",409);world.contributors.push(me);}
   world.points=h.combat.points;
  }
  if(h.combat.status==="won"&&!world.claimed.includes(me)){
   world.completedAt=now;world.respawnAt=recoveryUntil(e.member,now,e.until);world.member={id:e.member.id,type:e.member.type,name:e.member.name,level:e.member.level,loadout:e.member.loadout};
   grantEncounterLoot(h,e.member,world.contributors,me,now);world.claimed.push(me);
  }
 }
 recordOnline(h,row.seen,now);
 const results=await db.batch([
  q(db,"UPDATE enemy_encounter_world SET state=?,ends=?,revision=revision+1 WHERE id=? AND revision=? AND ends>? AND EXISTS (SELECT 1 FROM users WHERE id=? AND version=?)"+(starting?" AND NOT EXISTS (SELECT 1 FROM enemy_encounter_world old WHERE old.id<>? AND old.ends>? AND json_extract(old.state,'$.slot')=? AND json_extract(old.state,'$.respawnAt')>?)":""),JSON.stringify(world),Math.max(e.until,world.respawnAt||0),id,current.revision,now,me,row.version,...(starting?[id,now,slot,now]:[])),
  q(db,"UPDATE users SET state=?,version=version+1,seen=? WHERE id=? AND version=? AND changes()=1",JSON.stringify(h),now,me,row.version)
 ]);
 check(results.every(r=>Number(r.meta.changes)===1),"Встреча или герой изменились. Обнови данные и повтори действие.",409);
 return {hero:h};
}
