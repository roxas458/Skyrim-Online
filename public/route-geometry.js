// Geometry is independent of the atlas to avoid module cycles.
export const ASPECT=7168/5888;
export const routeDistance=(a,b)=>Math.hypot((a.x-b.x)*ASPECT,a.y-b.y);
export function routeLength(points){let n=0;for(let i=1;i<points.length;i++)n+=routeDistance(points[i-1],points[i]);return n;}
export function routeSample(points,fraction){
 const f=Math.max(0,Math.min(1,fraction)),length=routeLength(points);let left=f*length;
 for(let i=1;i<points.length;i++){
  const a=points[i-1],b=points[i],n=routeDistance(a,b);if(!n)continue;
  if(left<n)return {position:{x:a.x+(b.x-a.x)*left/n,y:a.y+(b.y-a.y)*left/n},remaining:[{x:a.x+(b.x-a.x)*left/n,y:a.y+(b.y-a.y)*left/n},...points.slice(i)],distance:f*length};
  left-=n;
 }
 const position={...points.at(-1)};return {position,remaining:[position],distance:length};
}
export function journeyFraction(j,now){return Math.max(0,Math.min(1,(now-j.start)/Math.max(1,j.end-j.start)));}
