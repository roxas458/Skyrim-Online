import {location,pointOf,distance,mapAspect,climate,validPoint} from "./world.js";
import {inns} from "./settlements.js";
import {npcSchedule} from "./npcs.js";
import {routeVia} from "./roads.js";
export const TRAVEL_HOUR=60000;
export const TRAVEL_DAY=24*TRAVEL_HOUR;
export const TRAVEL_CYCLE=7*TRAVEL_DAY;
export const TRAVEL_SPEED=.030;
export const CAMP_DURATION=120000;
const plans=new Map();
const mod=(n,m)=>((n%m)+m)%m;
const guestAnchor=(place,index)=>{
 const center=location(place),a=(index*.61803398875%1)*Math.PI*2;
 return {x:center.x+Math.cos(a)*.42/mapAspect,y:center.y+Math.sin(a)*.42};
};
export function makePath(points){
 let length=0;
 const segments=[];
 for(let i=1;i<points.length;i++){
  const from=points[i-1],to=points[i],size=distance(from,to);
  if(size>0){segments.push({from,to,start:length,end:length+size,size});length+=size;}
 }
 return {points,segments,length};
}
export function pointAlong(path,progress){
 const target=Math.max(0,Math.min(1,progress))*path.length;
 const segment=path.segments.find(s=>target<=s.end);
 if(!segment)return {...path.points.at(-1)};
 const f=(target-segment.start)/segment.size;
 return {x:segment.from.x+(segment.to.x-segment.from.x)*f,y:segment.from.y+(segment.to.y-segment.from.y)*f};
}
// Traverse known atlas anchors rather than the road graph. Small inland bends are
// deterministic and remain in map bounds; no claim of terrain-level navmesh accuracy.
export function wildernessRoute(route,index=0){
 const points=[pointOf(location(route[0]))];
 for(let i=1;i<route.length;i++){
  const a=pointOf(location(route[i-1])),b=pointOf(location(route[i])),d=distance(a,b);
  if(d>2){
   const bend=Math.min(.9,d*.08)*((index+i)%2?1:-1),mid={x:(a.x+b.x)/2-(b.y-a.y)/d*bend/mapAspect,y:(a.y+b.y)/2+(b.x-a.x)*mapAspect/d*bend};
   if(validPoint(mid))points.push(mid);
  }
  points.push(b);
 }
 return points;
}
export function travellerPlan(npc,home){
 if(!npc.travel&&!npc.migration)return null;
 if(plans.has(npc.id))return plans.get(npc.id);
 const {route,index,purpose,stayDays=1,mode="road"}=npc.travel||npc.migration,to=route.at(-1);
 const guest=guestAnchor(to,index);
 const points=[{...home},...(mode==="wilderness"?wildernessRoute(route,index):routeVia(route)),guest];
 const outbound=makePath(points),inbound=makePath([...points].reverse());
 const walkDuration=Math.ceil(outbound.length/TRAVEL_SPEED*1000);
 const meeting=npc.travel?.meeting;
 let camp=null;
 if(meeting){
  // The paired routes have the same atlas anchors and bend parity. Place both
  // stops along their shared first leg, separated by .12 map units.
  const first=location(route[0]),next=location(route[1]);
  const sharedPoints=wildernessRoute(route,index),leg=makePath(sharedPoints.slice(0,sharedPoints.findIndex(p=>p.x===next.x&&p.y===next.y)+1));
  const fraction=route.length>2?.82:.5,along=Math.max(.01,Math.min(leg.length-.01,leg.length*fraction+meeting.side*.06));
  const walkToCamp=Math.ceil((distance(home,first)+along)/outbound.length*walkDuration);
  const start=8*TRAVEL_HOUR+Math.ceil((leg.length+2)/TRAVEL_SPEED*1000);
  camp={group:meeting.group,position:pointAlong(outbound,walkToCamp/walkDuration),start,end:start+CAMP_DURATION,walkToCamp};
 }
 const duration=walkDuration+(camp?CAMP_DURATION:0);
 // Stagger by seven days and six hours. At least one complete day at the destination.
 const clockIndex=meeting?.index??index,offset=(clockIndex%7)*TRAVEL_DAY+(clockIndex%6)*TRAVEL_HOUR;
 const depart=camp?camp.start-camp.walkToCamp:8*TRAVEL_HOUR,arrive=depart+duration,returnAt=arrive+stayDays*TRAVEL_DAY,homeAt=returnAt+walkDuration;
 if(homeAt>=TRAVEL_CYCLE)throw new Error("NPC route exceeds its travel cycle: "+npc.id);
 const plan={from:npc.place,to,route,purpose,mode,home:{...home},guest,outbound,inbound,duration,walkDuration,camp,offset,depart,arrive,returnAt,homeAt};
 plans.set(npc.id,plan);return plan;
}
export function travellerMotion(npc,now,home){
 const p=travellerPlan(npc,home);
 if(!p)return null;
 const phase=mod(now+p.offset,TRAVEL_CYCLE),hour=climate(now).hour;
 const sleeping=hour<6||hour>=22;
 const outbound=phase>=p.depart&&phase<p.arrive;
 const inbound=phase>=p.returnAt&&phase<p.homeAt;
 const visiting=phase>=p.arrive&&phase<p.returnAt;
 const stage=outbound?"outbound":inbound?"return":visiting?"visit":"home";
 const nextIn=outbound?p.arrive-phase:inbound?p.homeAt-phase:visiting?p.returnAt-phase:phase<p.depart?p.depart-phase:TRAVEL_CYCLE-phase+p.depart;
 const trip={from:p.from,to:p.to,route:p.route,purpose:p.purpose,mode:p.mode,stage,nextIn,...(npc.migration?{migration:true}:{})};
 if(outbound||inbound){
  const from=outbound?p.from:p.to,to=outbound?p.to:p.from;
  const path=outbound?p.outbound:p.inbound,start=outbound?p.depart:p.returnAt;
  const camping=outbound&&p.camp&&phase>=p.camp.start&&phase<p.camp.end;
  const elapsed=phase-start-(outbound&&p.camp&&phase>=p.camp.end?CAMP_DURATION:0),progress=camping?p.camp.walkToCamp/p.walkDuration:elapsed/p.walkDuration;
  return {position:pointAlong(path,progress),moving:!camping,visible:true,available:false,travelling:true,guest:false,place:null,home:p.from,...(camping?{camp:{group:p.camp.group,remaining:p.camp.end-phase},social:"camp"}:{}),activity:camping?"Разговаривает на привале":outbound?(npc.wildernessResident?p.purpose:"Путешествует"):"Возвращается домой",location:(p.mode==="wilderness"?"Пеший путь по местности: ":"Дорога: ")+location(from).name+" → "+location(to).name,until:null,destination:{...path.points.at(-1)},remainingMs:nextIn,trip};
 }
 const place=visiting?p.to:p.from,position=visiting?p.guest:p.home;
 if(npc.migration){const s=npcSchedule(npc,now);return {position:{...position},moving:false,visible:s.available,available:s.available,travelling:false,guest:visiting,place,home:p.from,activity:s.activity,location:s.location,until:s.until,destination:{...position},remainingMs:0,trip,migrant:true};}
 return {position:{...position},moving:false,visible:!sleeping,available:!sleeping,travelling:false,guest:visiting,place,home:p.from,activity:sleeping?"Отдыхает":visiting?"В гостях":"Готовится к путешествию",location:visiting?(inns[place]?.[0]||"Гостевой двор"):sleeping?"Дом":"Окрестности поселения",until:sleeping?6:22,destination:{...position},remainingMs:0,trip};
}
