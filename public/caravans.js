import {caravans} from "./data/caravans.js";
import {location,pointOf,distance,goods} from "./world.js";
import {pointAlong} from "./npc-travel.js";
import {routeDelay} from "./world-events.js";
import {routeVia} from "./roads.js";
export {caravans};
export const CARAVAN_DAY=1440000,CARAVAN_CYCLE=5*CARAVAN_DAY,CARAVAN_SPEED=.035;
const mod=(n,m)=>((n%m)+m)%m;
function makePath(points){
 let length=0;const segments=[];
 for(let i=1;i<points.length;i++){
  const from=points[i-1],to=points[i],size=distance(from,to);
  if(size>0){segments.push({from,to,start:length,end:length+size,size});length+=size;}
 }
 return {points,segments,length};
}
// Preserve historical cargo schedules; switch each caravan only at a new cycle.
export const ROAD_CARAVAN_EPOCH=Date.UTC(2026,11,4);
function buildPlans(roads){return new Map(caravans.map(c=>{
 const points=roads?routeVia(c.route):c.route.map(id=>pointOf(location(id))),outbound=makePath(points),inbound=makePath([...points].reverse());
 const duration=Math.ceil(outbound.length/CARAVAN_SPEED*1000),depart=6*60000,arrive=depart+duration,returnAt=arrive+6*60000,homeAt=returnAt+duration;
 if(homeAt>=CARAVAN_CYCLE)throw Error("Caravan cycle too short: "+c.id);
 return [c.id,{outbound,inbound,duration,depart,arrive,returnAt,homeAt,offset:(c.index%5)*CARAVAN_DAY+(c.index%5)*60000}];
}));}
const plans=buildPlans(false),roadPlans=buildPlans(true);
export const caravanById=id=>caravans.find(c=>c.id===id);
export const caravanPlan=(c,now=0)=>{const p=plans.get(c.id),start=now-mod(now+p.offset,CARAVAN_CYCLE);return start>=ROAD_CARAVAN_EPOCH?roadPlans.get(c.id):p;};
export function scheduledCaravanPlan(c,now){
 const p=caravanPlan(c,now),phase=mod(now+p.offset,CARAVAN_CYCLE),start=now-phase;
 const delay=routeDelay(c.id,start,CARAVAN_CYCLE-p.homeAt);
 return {...p,start,phase,delay,arrive:p.arrive+delay,returnAt:p.returnAt+delay,homeAt:p.homeAt+delay};
}
export function caravanMotion(c,now){
 const p=scheduledCaravanPlan(c,now),phase=p.phase;
 const travelElapsed=phase-p.depart,mid=Math.floor(p.duration/2);
 const delayed=!!p.delay&&travelElapsed>=mid&&travelElapsed<mid+p.delay;
 const outboundElapsed=travelElapsed<mid?travelElapsed:Math.max(mid,travelElapsed-p.delay);
 const stage=phase<p.depart||phase>=p.homeAt?"home":phase<p.arrive?"outbound":phase<p.returnAt?"unloading":"return";
 const nextIn=stage==="home"?(phase<p.depart?p.depart-phase:CARAVAN_CYCLE-phase+p.depart):stage==="outbound"?p.arrive-phase:stage==="unloading"?p.returnAt-phase:p.homeAt-phase;
 const moving=stage==="outbound"||stage==="return";
 const position=stage==="outbound"?pointAlong(p.outbound,outboundElapsed/p.duration):stage==="return"?pointAlong(p.inbound,(phase-p.returnAt)/p.duration):stage==="unloading"?{...p.outbound.points.at(-1)}:{...p.outbound.points[0]};
 return {id:c.id,stage,moving,position,nextIn,...(p.delay?{delay:p.delay,delayed:stage==="outbound"&&delayed}:{}),from:stage==="return"?c.to:c.from,to:stage==="return"?c.from:c.to,loaded:stage==="home"||stage==="outbound",cargo:stage==="home"||stage==="outbound"?c.cargo:{},activity:stage==="outbound"&&delayed?"Задержка в пути":{home:"Подготовка груза",outbound:"Доставка товаров",unloading:"Груз доставлен",return:"Возвращается без груза"}[stage]};
}
// Arrival is a pure event derived from the shared clock, never an increment on read.
// Only deliveries in the current game day are included in the daily market stock.
export function arrivalAtOrBefore(c,now){
 const p=scheduledCaravanPlan(c,now);
 if(p.phase>=p.arrive)return p.start+p.arrive;
 const previous=scheduledCaravanPlan(c,p.start-1);
 return previous.start+previous.arrive;
}
export function deliveredToday(c,now){
 return arrivalAtOrBefore(c,now)>=Math.floor(now/CARAVAN_DAY)*CARAVAN_DAY;
}
const inboundByPlace=new Map();
for(const c of caravans){if(!inboundByPlace.has(c.to))inboundByPlace.set(c.to,[]);inboundByPlace.get(c.to).push(c);}
export function deliveryStock(place,shop,item,now){
 return (inboundByPlace.get(place)||[]).reduce((sum,c)=>sum+(c.shop===shop&&c.cargo[item]&&deliveredToday(c,now)?c.cargo[item]:0),0);
}
export function deliveryRevision(place,now){
 const start=Math.floor(now/CARAVAN_DAY)*CARAVAN_DAY;
 return (inboundByPlace.get(place)||[]).flatMap(c=>{const arrival=arrivalAtOrBefore(c,now);return arrival>=start?[c.id+":"+arrival]:[];}).join("|");
}
export function settlementCaravans(place,now){
 return caravans.filter(c=>c.from===place||c.to===place).map(c=>({caravan:c,motion:caravanMotion(c,now),incoming:c.to===place,delivered:c.to===place&&deliveredToday(c,now)}));
}
export function cargoManifest(c){return Object.entries(c.cargo).map(([id,quantity])=>({id,quantity,name:goods.find(g=>g.id===id)?.name||id}));}
