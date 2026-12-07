import {sites,siteTypes} from "./locations.js";
import {cities,city} from "./world.js";
const norm=s=>String(s||"").toLocaleLowerCase("ru").replaceAll("ё","е").trim();
export function atlasMatches(query="",type="all",hold="all",discovered=[],visited=[]){
 const q=norm(query),known=new Set(discovered),capitals=new Set(visited);
 return [...cities.map(c=>({...c,hold:c.id,type:"capital"})),...sites].filter(p=>(hold==="all"||p.hold===hold)&&(type==="all"||type===p.type||(type==="discovered"&&(p.type==="capital"?capitals:known).has(p.id))||type==="none"&&p.type==="capital")&&(!q||norm(p.name+" "+(p.nameEn||"")+" "+(city(p.hold)?.hold||"")+" "+(siteTypes[p.type]?.name||"Столица")).includes(q)));
}
// Screen-space decluttering: selected marker and capitals first; legacy and discovered sites next.
// Keep every marker searchable even when not visible at the current zoom.
export function visibleAtlasPins(entries,view,{selected="",filtered=false,known=[]}={}){
 const {width,height,zoom,fieldWidth,fieldHeight,panX=0,panY=0}=view;
 if(!(width>0&&height>0&&zoom>0&&fieldWidth>0&&fieldHeight>0))return new Set(entries.map(p=>p.id));
 const knownSet=new Set(known),rank=p=>p.id===selected?0:p.type==="capital"?1:knownSet.has(p.id)?2:!p.expanded?3:4;
 const sorted=[...entries].sort((a,b)=>rank(a)-rank(b)||a.id.localeCompare(b.id));
 const grid=new Map(),visible=new Set(),cell=29;
 for(const p of sorted){
  const x=fieldWidth/2+panX+(p.x/100-.5)*width*zoom,y=fieldHeight/2+panY+(p.y/100-.5)*height*zoom;
  if(p.id!==selected&&(x< -32||x>fieldWidth+32||y< -32||y>fieldHeight+32))continue;
  if(!filtered&&zoom<1.8&&rank(p)===4)continue;
  const gx=Math.floor(x/cell),gy=Math.floor(y/cell),radius=p.type==="capital"?32:24;let conflict=false;
  for(let dx=-2;dx<=2;dx++)for(let dy=-2;dy<=2;dy++)for(const other of grid.get((gx+dx)+":"+(gy+dy))||[])if(Math.hypot(x-other.x,y-other.y)<Math.max(radius,other.radius))conflict=true;
  if(conflict&&rank(p)>1)continue;
  const k=gx+":"+gy;if(!grid.has(k))grid.set(k,[]);grid.get(k).push({x,y,radius});visible.add(p.id);
 }
 return visible;
}
