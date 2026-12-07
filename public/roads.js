import {location,cities,pointOf,validPoint,walkingSeconds,WALK_SPEED} from "./world.js";
import {routeDistance,routeLength} from "./route-geometry.js";
// Authored schematic atlas roads, not extracted Bethesda navigation meshes.
const junctions=[
 ["westcross","Западный перекрёсток",27,53],["marshcross","Болотный перекрёсток",37,35],
 ["tundracross","Перекрёсток тундры",51,49],["northcross","Северный перекрёсток",57,34],
 ["eastcross","Перекрёсток Белой реки",70,47],["riftcross","Рифтский перекрёсток",81,73],
 ["southcross","Южный перекрёсток",43,72],["rivercross","Переправа через Белую реку",59,57]
];
// Schematic connector nodes are recalibrated from corrected atlas landmarks; not surveyed road splines.
const junctionAnchors={westcross:["markarth","rorikstead",.65],marshcross:["dragonbridge","morthal",.6],tundracross:["labyrinthian","whiterun",.55],northcross:["fortdunstad","saarthal",.4],eastcross:["valtheim","fortamol",.55],riftcross:["ivarstead","riften",.58],southcross:["falkreath","guardian",.55],rivercross:["honningbrew","valtheim",.2]};
export const roadJunctions=junctions.map(([id,name,x,y])=>{const [a,b,t]=junctionAnchors[id],p=location(a),q=location(b);return {id,name,x:p.x+(q.x-p.x)*t,y:p.y+(q.y-p.y)*t};});
const chains=[
 ["markarth","westcross","rorikstead","fortgreymoor","whiterun"],
 ["markarth","karthwasten","dragonbridge","solitude"],
 ["westcross","karthwasten"],["westcross","fortsungard","falkreath"],
 ["dragonbridge","marshcross","morthal","stonehills","fortdunstad","northcross","saarthal","winterhold"],
 ["solitude","marshcross","ustengrav","dawnstar","fortdunstad"],
 ["morthal","labyrinthian","tundracross","whiterun"],
 ["stonehills","labyrinthian"],["tundracross","haltedstream","volunruud","fortdunstad"],
 ["northcross","eastcross","windhelm"],["saarthal","azurashrine","windhelm"],
 ["whiterun","rivercross","eastcross","fortamol","darkwater","kynesgrove","windhelm"],
 ["windhelm","kynesgrove","mzulft","gloombound"],["darkwater","shorsstone","riftcross","riften"],
 ["fortamol","ivarstead","riftcross"],["shorsstone","riften"],
 ["whiterun","riverwood","embershard","helgen","ivarstead"],
 ["riverwood","guardian","southcross","falkreath"],["helgen","orphanrock","ivarstead"],
 ["ivarstead","highhrothgar","throat"],["riverwood","bleakfalls"],["fortgreymoor","brokenfang","southcross"],
 ["southcross","bloatedmans","falkreath"],["westcross","kolskeggr","lefthand","markarth"],
 ["morthal","fortsnowhawk","dragonbridge"],["solitude","shadowgreen"],["helgen","avanchnzel","riften"]
];
let graph;
export function roadGraph(){
 if(graph)return graph;
 const nodes=new Map(roadJunctions.map(p=>[p.id,p])),edges=[],adj=new Map(),seen=new Set();
 for(const chain of chains)for(let i=1;i<chain.length;i++){
  const a=chain[i-1],b=chain[i];const from=nodes.get(a)||location(a),to=nodes.get(b)||location(b);
  if(!from||!to)throw Error("Unknown road node "+a+" / "+b);
  nodes.set(a,from);nodes.set(b,to);const key=[a,b].sort().join(":");if(seen.has(key))continue;seen.add(key);
  // A small bend gives the original atlas's approximate roads a continuous shared polyline.
  const dx=to.x-from.x,dy=to.y-from.y,len=Math.hypot(dx,dy),bend=Math.min(.65,len*.045);
  const mid={x:(from.x+to.x)/2-dy/len*bend,y:(from.y+to.y)/2+dx/len*bend};
  const points=[pointOf(from),mid,pointOf(to)],length=routeLength(points);
  edges.push({a,b,points,length});
  for(const [u,v,p] of [[a,b,points],[b,a,[...points].reverse()]]){
   if(!adj.has(u))adj.set(u,[]);adj.get(u).push({to:v,points:p,length});
  }
 }
 graph={nodes,edges,adj};return graph;
}
const pathCache=new Map();
export function roadPath(from,to){
 const g=roadGraph();if(!g.nodes.has(from)||!g.nodes.has(to))return null;
 const key=from+">"+to;if(pathCache.has(key))return pathCache.get(key);
 const dist=new Map([[from,0]]),prev=new Map(),open=new Set(g.nodes.keys());
 while(open.size){
  let u=null,best=Infinity;for(const id of open){const d=dist.get(id)??Infinity;if(d<best){u=id;best=d;}}
  if(u===null)break;open.delete(u);if(u===to)break;
  for(const e of g.adj.get(u)||[]){const d=best+e.length;if(d<(dist.get(e.to)??Infinity)){dist.set(e.to,d);prev.set(e.to,{from:u,edge:e});}}
 }
 if(!dist.has(to))return null;
 const ids=[to],legs=[];for(let cur=to;cur!==from;){const p=prev.get(cur);legs.unshift(p.edge.points);cur=p.from;ids.unshift(cur);}
 const points=[pointOf(g.nodes.get(from)),...legs.flatMap(p=>p.slice(1))];
 const result={ids,points,length:routeLength(points)};if(pathCache.size>=2048)pathCache.delete(pathCache.keys().next().value);pathCache.set(key,result);return result;
}
export function routeVia(ids){const points=[];for(let i=1;i<ids.length;i++){const p=roadPath(ids[i-1],ids[i]);if(!p)throw Error("Disconnected road: "+ids[i-1]+" / "+ids[i]);points.push(...(i===1?p.points:p.points.slice(1)));}return points;}
// For arbitrary positions, choose the best total connector + road distance among the closest four nodes.
export function nearestRoadNodes(point,count=1){return [...roadGraph().nodes.values()].sort((a,b)=>routeDistance(point,a)-routeDistance(point,b)||a.id.localeCompare(b.id)).slice(0,count);}
export function planRoadTrip(from,to){
 if(!validPoint(from)||!validPoint(to))return null;
 const starts=nearestRoadNodes(from,4),ends=nearestRoadNodes(to,4);
 const startExact=starts.find(p=>routeDistance(from,p)<.01),endExact=ends.find(p=>routeDistance(to,p)<.01);
 let best=null;
 for(const a of startExact?[startExact]:starts)for(const b of endExact?[endExact]:ends){
  // Do not skip nearby roads by connecting across a large part of the map.
  if(routeDistance(from,a)>routeDistance(from,starts[0])+2||routeDistance(to,b)>routeDistance(to,ends[0])+2)continue;
  const path=roadPath(a.id,b.id);if(!path)continue;
  const points=[pointOf(from),...path.points,pointOf(to)].filter((p,i,all)=>!i||routeDistance(p,all[i-1])>1e-8),length=routeLength(points);
  if(!best||length<best.length)best={ids:path.ids,points,length};
 }
 return best||{ids:[],points:[pointOf(from),pointOf(to)],length:routeDistance(from,to)};
}
export function roadSeconds(length,race){return Math.max(1,Math.ceil(length/(WALK_SPEED*([0,3,9].includes(race)?1.2:1))));}
export const carriageStops=["whiterun","solitude","markarth","windhelm","riften"];
export const CARRIAGE_SPEED=.16;
export function carriageQuote(from,to){
 if(!carriageStops.includes(from)||!cities.some(c=>c.id===to)||from===to)return null;
 const route=roadPath(from,to);return route?{...route,price:carriageStops.includes(to)?20:50,seconds:Math.max(1,Math.ceil(route.length/CARRIAGE_SPEED))}:null;
}
