import {statisticsFor} from "../../public/player-statistics.js";
import {distance,validPoint} from "../../public/world.js";
import {routeLength,journeyFraction} from "../../public/route-geometry.js";
export function addStat(h,key,value){
 h.statistics=statisticsFor(h);
 if(Object.hasOwn(h.statistics,key)&&Number.isFinite(value)&&value>=0)h.statistics[key]+=value;
}
export function recordLeg(h,position,now){
 if(h.journey&&validPoint(h.journey.from))addStat(h,"distance",h.journey.path?routeLength(h.journey.path)*journeyFraction(h.journey,now):distance(h.journey.from,position));
}
export function recordOnline(h,seen,now){
 // Count only consecutive observations within the existing online presence window.
 const dt=now-seen;if(dt>0&&dt<=45000)addStat(h,"onlineMs",dt);
}
