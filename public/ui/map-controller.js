import {mapAspect,worldPosition,location,city} from "../world.js";
export function createMapController({$,h,now,getSelected,isBlocked,onWalk,onViewport=()=>{}}){
 let zoom=1,pan={x:0,y:0},drag=null;
function mapSize(){const f=$("#field"),width=Math.max(f.clientWidth,f.clientHeight*mapAspect);return {width,height:width/mapAspect};}
function transform(){
 const f=$("#field"),terrain=$("#terrain"),size=mapSize(),mx=Math.max(0,(size.width*zoom-f.clientWidth)/2),my=Math.max(0,(size.height*zoom-f.clientHeight)/2);
 pan.x=Math.min(mx,Math.max(-mx,pan.x));pan.y=Math.min(my,Math.max(-my,pan.y));
 terrain.style.width=size.width+"px";terrain.style.height=size.height+"px";
 terrain.style.transform="translate(-50%, -50%) translate("+pan.x+"px,"+pan.y+"px) scale("+zoom+")";
 terrain.dataset.zoom=String(zoom);terrain.style.setProperty("--counter-zoom",1/zoom);f.classList.toggle("enlarged",size.width*zoom>f.clientWidth||size.height*zoom>f.clientHeight);
 $("#zoom-in").disabled=zoom>=12;$("#zoom-out").disabled=zoom<=1;
 onViewport({...size,zoom,fieldWidth:f.clientWidth,fieldHeight:f.clientHeight,panX:pan.x,panY:pan.y,dpr:globalThis.devicePixelRatio||1});
}
function focusPoint(c,minZoom=1){zoom=Math.max(zoom,Math.min(12,minZoom));const size=mapSize();pan={x:(0.5-c.x/100)*size.width*zoom,y:(0.5-c.y/100)*size.height*zoom};transform();}
function focusPin(){focusPoint(location(getSelected())||city("whiterun"));}
function zoomBy(mult,anchor=null){
 const old=zoom;zoom=Math.max(1,Math.min(12,zoom*mult));
 if(anchor){const ratio=zoom/old;pan={x:anchor.x+(pan.x-anchor.x)*ratio,y:anchor.y+(pan.y-anchor.y)*ratio};}transform();
}
$("#zoom-in").onclick=()=>zoomBy(1.35);
$("#zoom-out").onclick=()=>zoomBy(1/1.35);
$("#center").onclick=()=>{zoom=h()?Math.max(zoom,2):1;focusPoint(h()?worldPosition(h(),now()):location(getSelected()));};
$("#field").addEventListener("wheel",e=>{if(e.target.closest("button,label,input"))return;e.preventDefault();const r=$("#field").getBoundingClientRect();zoomBy(e.deltaY<0?1.15:1/1.15,{x:e.clientX-r.left-r.width/2,y:e.clientY-r.top-r.height/2});},{passive:false});
$("#field").addEventListener("pointerdown",e=>{if(isBlocked()||e.button!==0||e.target.closest("button,label,input,select,a,.world-hud,.world-tools,#layer-menu,#vital-hud")||drag)return;drag={id:e.pointerId,x:e.clientX,y:e.clientY,panX:pan.x,panY:pan.y,moved:false};$("#field").setPointerCapture(e.pointerId);});
$("#field").addEventListener("pointermove",e=>{if(!drag||drag.id!==e.pointerId)return;const dx=e.clientX-drag.x,dy=e.clientY-drag.y;if(Math.hypot(dx,dy)>7)drag.moved=true;if(drag.moved){pan={x:drag.panX+dx,y:drag.panY+dy};transform();}});
$("#field").addEventListener("pointerup",e=>{if(!drag||drag.id!==e.pointerId)return;const clicked=!drag.moved;drag=null;if(!clicked)return;const rect=$("#terrain").getBoundingClientRect(),point={x:100*(e.clientX-rect.left)/rect.width,y:100*(e.clientY-rect.top)/rect.height};if(point.x<2||point.x>98||point.y<2||point.y>98)return;onWalk(point);});
$("#field").addEventListener("pointercancel",()=>drag=null);
$("#field").addEventListener("lostpointercapture",()=>drag=null);

 function focusSelected(minZoom=1){zoom=Math.max(minZoom,zoom);focusPin();}
 return {transform,focusPoint,focusPin,focusSelected};
}
