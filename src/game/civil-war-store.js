import {readCivilWar} from "./civil-war-state.js";
import {campaignReason,completeCampaignChapter} from "../../public/war-campaign.js";
import {audienceReason,audienceReply} from "../../public/war-immersion.js";
export {readCivilWar} from "./civil-war-state.js";
import {warSide,warRecord,warMissionReason,WAR_MISSIONS,applyWarInfluence,warTotals} from "../../public/civil-war.js";
import {advanceHeroClock} from "./hero-clock.js";
import {recordOnline} from "./statistics.js";
import {check,log} from "./core.js";
import {ensureWarehouse} from "./market-store.js";
import {developmentState} from "../../public/development.js";
const q=(db,sql,...args)=>db.prepare(sql).bind(...args);
export async function civilWarSnapshot(db,now){
 const {revision,state}=await readCivilWar(db,now);return {...state,revision,totals:warTotals(state)};
}
export async function civilWarAction(db,row,a,now){
 if(a.type==="chapter")return chapterAction(db,row,a,now);
 if(a.type==="audience"){const h=JSON.parse(row.state);advanceHeroClock(h,now);const source=a.source===undefined?"desk":a.source;const reason=audienceReason(h,a.officer,a.topic,now,source);check(!reason,reason,409);const {state}=await readCivilWar(db,now);return audienceReply(h,state,a.officer,a.topic,now,source);}
 check(a.type==="mission"&&typeof a.hold==="string"&&typeof a.mission==="string"&&Object.hasOwn(WAR_MISSIONS,a.mission),"Неизвестное поручение.",409);
 const {revision,state}=await readCivilWar(db,now),h=JSON.parse(row.state),place=a.place===undefined?a.hold:a.place;
 check(typeof place==="string","Поселение не найдено.",409);
 advanceHeroClock(h,now);const reason=warMissionReason(h,state,a.hold,a.mission,now,place);check(!reason,reason,409);
 const mission=WAR_MISSIONS[a.mission],side=warSide(h),r=warRecord(h,state.day);
 if(mission.item)h.inventory[mission.item]-=mission.quantity;
 h.gold+= (mission.gold||0)-(mission.goldCost||0);h.xp+=mission.xp;
 r.done.push(a.hold);r.total+=mission.xp;r.service+=mission.stability>0?mission.stability:0;if(mission.once)r.archives.push(a.hold);h.civilWar=r;
 applyWarInfluence(state,a.hold,side,mission);log(h,now,"Гражданская война: "+mission.name);recordOnline(h,row.seen,now);
 let warehouse=null;
 if(mission.treasury){const w=await ensureWarehouse(db,place,state.day),data=JSON.parse(w.state);data.development=developmentState(place,data.development);const d=data.development;d.treasury=Math.min(50000,d.treasury+mission.treasury);d.prosperity=Math.min(100,d.prosperity+(mission.prosperity||0));if(d.community){d.community.food=Math.min(500,d.community.food+(mission.food||0));d.community.materials=Math.min(500,d.community.materials+(mission.materials||0));d.community.wellbeing=Math.min(100,d.community.wellbeing+2);}warehouse={...w,state:data};}
 const first=q(db,"UPDATE civil_war_world SET state=?,revision=revision+1 WHERE id=1 AND revision=? AND EXISTS (SELECT 1 FROM users WHERE id=? AND version=?)"+(warehouse?" AND EXISTS (SELECT 1 FROM market_warehouse WHERE place=? AND day=? AND revision=?)":""),JSON.stringify(state),revision,row.id,row.version,...(warehouse?[place,warehouse.day,warehouse.revision]:[]));
 const second=q(db,"UPDATE users SET state=?,version=version+1,seen=? WHERE id=? AND version=? AND changes()=1",JSON.stringify(h),now,row.id,row.version);
 const writes=[first,second];if(warehouse)writes.push(q(db,"UPDATE market_warehouse SET state=?,revision=revision+1 WHERE place=? AND day=? AND revision=? AND changes()=1",JSON.stringify(warehouse.state),place,warehouse.day,warehouse.revision));
 const result=await db.batch(writes);check(result.every(x=>Number(x.meta.changes)===1),"Мир изменился. Повтори действие.",409);return {ok:true};
}

async function chapterAction(db,row,a,now){
 check(typeof a.chapter==="string","Глава не найдена.",409);
 const {revision,state}=await readCivilWar(db,now),h=JSON.parse(row.state);
 advanceHeroClock(h,now);const reason=campaignReason(h,state,a.chapter);check(!reason,reason,409);
 const c=completeCampaignChapter(h,state,a.chapter);
 log(h,now,"Гражданская кампания: "+c.title);recordOnline(h,row.seen,now);
 const result=await db.batch([
 q(db,"UPDATE civil_war_world SET state=?,revision=revision+1 WHERE id=1 AND revision=? AND EXISTS (SELECT 1 FROM users WHERE id=? AND version=?)",JSON.stringify(state),revision,row.id,row.version),
 q(db,"UPDATE users SET state=?,version=version+1,seen=? WHERE id=? AND version=? AND changes()=1",JSON.stringify(h),now,row.id,row.version)
 ]);
 check(result.every(x=>Number(x.meta.changes)===1),"Мир изменился. Повтори действие.",409);return {ok:true};
}
