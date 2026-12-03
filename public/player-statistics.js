import {distance,worldPosition,validPoint} from "./world.js";
export function statisticsFor(h){
 const old=h?.statistics||{},n=k=>Number.isFinite(old[k])&&old[k]>=0?old[k]:0;
 return {distance:n("distance"),journeys:n("journeys"),bought:n("bought"),sold:n("sold"),gathered:n("gathered"),onlineMs:n("onlineMs"),eventsDone:Number.isSafeInteger(old.eventsDone)&&old.eventsDone>=0?old.eventsDone:Object.values(h?.eventTasks||{}).filter(t=>t.status==="done").length};
}
export function traveledDistance(h,now){
 const j=h?.journey;
 return statisticsFor(h).distance+(j&&validPoint(j.from)?distance(j.from,worldPosition(h,now)):0);
}
