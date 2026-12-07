import {roadEncounters,encounterById,nearRoadEncounter,encounterRecord} from "../../public/road-encounters.js";
import {availableCount} from "../../public/settlements.js";
import {prepareCivicDelivery} from "./civic-world.js";
import {check,log} from "./core.js";
import {advanceHeroClock} from "./hero-clock.js";
import {recordOnline} from "./statistics.js";
import {rememberEncounter} from "./road-encounters.js";
const q=(db,sql,...args)=>db.prepare(sql).bind(...args);
const empty=()=>({contributors:[],claimed:[]});
export async function roadEncounterSnapshot(db,row,now){
 const events=roadEncounters(now).filter(e=>e.shared);
 const rows=(await q(db,"SELECT id,state FROM road_encounter_world WHERE ends>?",now).all()).results;
 const byId=new Map(rows.map(r=>[r.id,JSON.parse(r.state)]));
 return events.map(e=>{const state=byId.get(e.id)||empty();return {id:e.id,count:state.contributors.length,goal:e.goal,contributed:!!row&&state.contributors.includes(row.id),claimed:!!row&&state.claimed.includes(row.id)};});
}
export async function sharedEncounterAction(db,row,a,now){
 check(["contribute","claim"].includes(a.type),"Неизвестное действие события.",409);
 const e=encounterById(a.encounter,now);check(e?.shared,"Общее событие завершилось или не найдено.",409);
 const h=JSON.parse(row.state);advanceHeroClock(h,now);
 check(!h.journey&&nearRoadEncounter(h,e,now),"Остановись у места события.",409);
 await q(db,"DELETE FROM road_encounter_world WHERE ends<=?",now).run();
 await q(db,"INSERT OR IGNORE INTO road_encounter_world(id,ends,revision,state) VALUES(?,?,0,?)",e.id,e.end,JSON.stringify(empty())).run();
 const current=await q(db,"SELECT revision,state FROM road_encounter_world WHERE id=?",e.id).first();
 const state=JSON.parse(current.state),me=row.id,record=encounterRecord(h,e.id);
 let delivery=null;
 if(a.type==="contribute"){
  check(!state.contributors.includes(me)&&!record&&state.contributors.length<e.goal,"Вклад уже внесён или цель достигнута.",409);
  check(availableCount(h,e.item)>=e.quantity,"Не хватает свободных припасов.",409);
  h.inventory[e.item]-=e.quantity;state.contributors.push(me);
  delivery=await prepareCivicDelivery(db,h,e,now,state.contributors.length===e.goal);
  rememberEncounter(h,e,now,"contributed");log(h,now,"Вклад в общее событие: "+e.title);
 }else{
  check(state.contributors.length>=e.goal&&state.contributors.includes(me)&&!state.claimed.includes(me)&&record?.status==="contributed","Награда ещё не доступна или уже получена.",409);
  state.claimed.push(me);h.gold+=e.gold;h.xp+=e.xp;rememberEncounter(h,e,now,"done");log(h,now,"Общее событие завершено: "+e.title);
 }
 const warehouseGuard=delivery?" AND EXISTS (SELECT 1 FROM market_warehouse WHERE place=? AND day=? AND revision=?)":"";
 const first=q(db,"UPDATE road_encounter_world SET state=?,revision=revision+1 WHERE id=? AND revision=? AND ends>? AND EXISTS (SELECT 1 FROM users WHERE id=? AND version=?)"+warehouseGuard,JSON.stringify(state),e.id,current.revision,now,row.id,row.version,...(delivery?[delivery.place,delivery.day,delivery.revision]:[]));
 recordOnline(h,row.seen,now);
 const second=q(db,"UPDATE users SET state=?,version=version+1,seen=? WHERE id=? AND version=? AND changes()=1",JSON.stringify(h),now,row.id,row.version);
 const writes=[first,second];
 if(delivery)writes.push(q(db,"UPDATE market_warehouse SET state=?,revision=revision+1 WHERE place=? AND day=? AND revision=? AND changes()=1",JSON.stringify(delivery.state),delivery.place,delivery.day,delivery.revision));
 const results=await db.batch(writes);check(results.every(r=>Number(r.meta.changes)===1),"Событие или персонаж изменились. Повтори действие.",409);
 return {ok:true};
}
