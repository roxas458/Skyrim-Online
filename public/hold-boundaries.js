import {cities,mapAspect} from "./world.js";
import {regions} from "./regional-weather.js";
// Approximate gameplay regions: same distance metric as regionFor. Not canonical hold frontiers.
const weights=mapAspect*mapAspect;
const palette=["#c5a15e","#a3bec8","#b38a79","#9cbba2","#abb8da","#b7cfdd","#c1a8ca","#c2a277","#86a997"];
function clip(poly,a,b,c){
 const result=[];
 for(let i=0;i<poly.length;i++){
  const p=poly[i],q=poly[(i+1)%poly.length],u=a*p.x+b*p.y-c,v=a*q.x+b*q.y-c;
  if(u<=1e-8)result.push(p);
  if((u<0&&v>0)||(u>0&&v<0)){const t=u/(u-v);result.push({x:p.x+(q.x-p.x)*t,y:p.y+(q.y-p.y)*t});}
 }
 return result;
}
export function buildHoldBoundaries(){
 return cities.map((p,i)=>{
  let points=[{x:0,y:0},{x:100,y:0},{x:100,y:100},{x:0,y:100}];
  for(const q of cities)if(q.id!==p.id)points=clip(points,2*weights*(q.x-p.x),2*(q.y-p.y),weights*(q.x*q.x-p.x*p.x)+q.y*q.y-p.y*p.y);
  const center=points.reduce((s,v)=>({x:s.x+v.x/points.length,y:s.y+v.y/points.length}),{x:0,y:0});
  return {id:p.id,name:regions[p.id].name,color:palette[i],points,label:{x:Math.min(92,Math.max(8,center.x)),y:Math.min(91,Math.max(9,center.y))}};
 });
}
export const holdBoundaries=buildHoldBoundaries();
export function holdContains(poly,p){
 return poly.points.every((a,i)=>{const b=poly.points[(i+1)%poly.points.length];return (b.x-a.x)*(p.y-a.y)-(b.y-a.y)*(p.x-a.x)>=-1e-6;});
}
export function boundaryMarkup(){
 const paths=holdBoundaries.map(h=>'<polygon points="'+h.points.map(p=>p.x.toFixed(5)+','+p.y.toFixed(5)).join(' ')+'" fill="'+h.color+'" class="hold-area" data-hold="'+h.id+'"/>').join("");
 const edges=new Map();
 for(const h of holdBoundaries)for(let i=0;i<h.points.length;i++){const a=h.points[i],b=h.points[(i+1)%h.points.length];if((a.x===0&&b.x===0)||(a.x===100&&b.x===100)||(a.y===0&&b.y===0)||(a.y===100&&b.y===100))continue;const key=[a,b].map(p=>p.x.toFixed(5)+','+p.y.toFixed(5)).sort().join(" ");edges.set(key,'<line x1="'+a.x+'" y1="'+a.y+'" x2="'+b.x+'" y2="'+b.y+'" vector-effect="non-scaling-stroke"/>');}
 return '<svg class="hold-polygons" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">'+paths+'<g class="hold-lines">'+[...edges.values()].join("")+'</g></svg>'+holdBoundaries.map(h=>'<span class="hold-name" style="left:'+h.label.x+'%;top:'+h.label.y+'%">'+h.name+'</span>').join("");
}
