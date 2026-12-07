import {calendarAt} from "../../public/world-calendar.js";
import {seedCivilWar,advanceCivilWarState} from "../../public/civil-war.js";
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
