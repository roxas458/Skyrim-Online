// Stateless fantasy-world animation and ambience; does not select or pursue targets.
import {routineMotion,ENEMY_ROUTINE_EPOCH} from "./enemy-routines.js";
import {activityProfiles} from "../../public/data/enemy-behavior.js";
import {ENEMY_CYCLE} from "../../public/data/enemies.js";
import {cities,distance,mapAspect,validPoint,worldPosition} from "../../public/world.js";
import {sites} from "../../public/locations.js";
import {calendarAt} from "../../public/world-calendar.js";
const protectedPlaces=[...cities,...sites.filter(p=>["village","farm","mine","mill","stronghold","dock"].includes(p.type))];
const hash=s=>{let h=2166136261;for(const c of s)h=Math.imul(h^c.charCodeAt(0),16777619)>>>0;return h;};
const lerp=(a,b,t)=>({x:a.x+(b.x-a.x)*t,y:a.y+(b.y-a.y)*t});
const radiusCache=new Map();
export function activityRadius(group){
 if(radiusCache.has(group.site))return radiusCache.get(group.site);
 const p=group.position,border=Math.min((p.x-2)*mapAspect,(98-p.x)*mapAspect,p.y-2,98-p.y);
 const radius=Math.max(0,Math.min(.38,border,...protectedPlaces.map(q=>distance(p,q)-.76)));
 radiusCache.set(group.site,radius);return radius;
}
export function activityPoints(group,member){
 const radius=activityRadius(group),phase=hash(member.id+":phase")%360*Math.PI/180;
 return Array.from({length:6},(_,i)=>{const a=phase+i*Math.PI/3,r=radius*(.5+(hash(member.id+":"+i)%40)/100);return {x:group.position.x+Math.cos(a)*r/mapAspect,y:group.position.y+Math.sin(a)*r};});
}
export function ambientPositions(visitors,now){
 return visitors.filter(v=>v&&!v.interior&&!v.justice?.sentence).map(v=>worldPosition(v,now)).filter(validPoint);
}
export function enemyActivity(group,member,now,positions=[]){
 if(now>=ENEMY_ROUTINE_EPOCH)return routineMotion(group,member,now,activityRadius(group),activityPoints(group,member)[0],positions);
 const profile=activityProfiles[member.type]||"nature",points=activityPoints(group,member);
 const age=((now%ENEMY_CYCLE)+ENEMY_CYCLE)%ENEMY_CYCLE,offset=hash(member.id+":clock")%60000;
 const slot=20000,step=Math.floor((age+offset)/slot),f=((age+offset)%slot)/slot;
 // Every slot is continuous, with pauses at its beginning or end. No tactical pathfinding.
 const a=points[step%points.length],b=points[(step+1)%points.length];
 const hour=calendarAt(now-((age+offset)%slot)).hour,night=hour<6||hour>=21;
 const rest=profile==="nocturnal"?!night:profile==="humanoid"?night:profile==="quiet"?step%3!==0:false;
 const pause=rest?.65:profile==="construct"?.12:.35;
 const progress=f<=pause?0:(f-pause)/(1-pause);
 const position=lerp(a,b,progress);
 const activity=positions.some(p=>distance(p,position)<=.42)?"aware":progress>0?"roaming":rest?(profile==="quiet"?"dormant":"resting"):"idle";
 return {position,activity};
}
