import {calendarAt} from "../../public/world-calendar.js";
import {seedCivilWar,advanceCivilWarState,warSide,warRecord,warMissionReason,WAR_MISSIONS,applyWarInfluence,warTotals} from "../../public/civil-war.js";
import {advanceHeroClock} from "./hero-clock.js";
import {recordOnline} from "./statistics.js";
import {check,log} from "./core.js";
import {ensureWarehouse} from "./market-store.js";
import {developmentState} from "../../public/development.js";
const q=(db,sql,...args)=>db.prepare(sql).bind(...args);
export async function readCivilWar(db,now){
 const day=calendarAt(now).absoluteDay;
 for(let i=0;i<8;i++){
  const row=await q(db,"SELECT revision,state FROM civil_war_world WHERE id=1").first();
  if(!row){await q(db,"INSERT OR IGNORE INTO civil_war_world(id,revision,state) VALUES(1,0,?)",JSON.stringify(seedCivilWar(day))).run();continue;}
  const state=JSON.parse(row.state);
  if(state.day>=day)return {revision:Number(row.revision),state};
  const next=advanceCivilWarState(state,day);
  await q(db,"UPDATE civil_war_world SET state=?,revision=revision+1 WHERE id=1 AND revision=?",JSON.stringify(next),row.revision).run();
 }
 throw Error("Civil war contention");
}
export async function civilWarSnapshot(db,now){
 const {revision,state}=await readCivilWar(db,now);return {...state,revision,totals:warTotals(state)};
}
export async function civilWarAction(db,row,a,now){
 check(a.type==="mission"&&typeof a.hold==="string"&&typeof a.mission==="string"&&Object.hasOwn(WAR_MISSIONS,a.mission),"Неизвестное поручение.",409);
 const {revision,state}=await readCivilWar(db,now),h=JSON.parse(row.state);
 advanceHeroClock(h,now);const reason=warMissionReason(h,state,a.hold,a.mission,now);check(!reason,reason,409);
 const mission=WAR_MISSIONS[a.mission],side=warSide(h),r=warRecord(h,state.day);
 if(mission.item)h.inventory[mission.item]-=mission.quantity;
 h.gold+= (mission.gold||0)-(mission.goldCost||0);h.xp+=mission.xp;
 r.done.push(a.hold);r.total+=mission.xp;r.service+=mission.stability>0?mission.stability:0;if(mission.once)r.archives.push(a.hold);h.civilWar=r;
 applyWarInfluence(state,a.hold,side,mission);log(h,now,"Гражданская война: "+mission.name);recordOnline(h,row.seen,now);
 let warehouse=null;
 if(mission.treasury){const w=await ensureWarehouse(db,a.hold,state.day),data=JSON.parse(w.state);data.development=developmentState(a.hold,data.development);data.development.treasury=Math.min(50000,data.development.treasury+mission.treasury);warehouse={...w,state:data};}
 const first=q(db,"UPDATE civil_war_world SET state=?,revision=revision+1 WHERE id=1 AND revision=? AND EXISTS (SELECT 1 FROM users WHERE id=? AND version=?)"+(warehouse?" AND EXISTS (SELECT 1 FROM market_warehouse WHERE place=? AND day=? AND revision=?)":""),JSON.stringify(state),revision,row.id,row.version,...(warehouse?[a.hold,warehouse.day,warehouse.revision]:[]));
 const second=q(db,"UPDATE users SET state=?,version=version+1,seen=? WHERE id=? AND version=? AND changes()=1",JSON.stringify(h),now,row.id,row.version);
 const writes=[first,second];if(warehouse)writes.push(q(db,"UPDATE market_warehouse SET state=?,revision=revision+1 WHERE place=? AND day=? AND revision=? AND changes()=1",JSON.stringify(warehouse.state),a.hold,warehouse.day,warehouse.revision));
 const result=await db.batch(writes);check(result.every(x=>Number(x.meta.changes)===1),"Мир изменился. Повтори действие.",409);return {ok:true};
}
