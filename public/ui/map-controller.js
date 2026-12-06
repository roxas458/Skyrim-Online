import {mapAspect,worldPosition,location,city} from "../world.js";
export function gestureTransform(zoom,pan,from,to,scale){const next=Math.max(1,Math.min(12,zoom*scale)),ratio=next/zoom;return {zoom:next,pan:{x:to.x+(pan.x-from.x)*ratio,y:to.y+(pan.y-from.y)*ratio}};}
export function createMapController({$,h,now,getSelected,isBlocked,onWalk,onViewport=()=>{}}){
 let zoom=1,pan={x:0,y:0},drag=null,pinch=null,suppressed=false,lastSize=null;
 const touches=new Map(),field=$("#field");
 const local=e=>{const r=field.getBoundingClientRect();return {x:e.clientX-r.left-r.width/2,y:e.clientY-r.top-r.height/2};};
 const pair=()=>{const [a,b]=touches.values();return a&&b?{center:{x:(a.x+b.x)/2,y:(a.y+b.y)/2},span:Math.max(1,Math.hypot(a.x-b.x,a.y-b.y))}:null;};
function mapSize(){const f=$("#field"),width=Math.max(f.clientWidth,f.clientHeight*mapAspect);return {width,height:width/mapAspect};}
function transform(){
 const f=$("#field"),terrain=$("#terrain"),size=mapSize(),mx=Math.max(0,(size.width*zoom-f.clientWidth)/2),my=Math.max(0,(size.height*zoom-f.clientHeight)/2);
 lastSize=size;
 pan.x=Math.min(mx,Math.max(-mx,pan.x));pan.y=Math.min(my,Math.max(-my,pan.y));
 terrain.style.width=size.width+"px";terrain.style.height=size.height+"px";
 terrain.style.transform="translate(-50%, -50%) translate("+pan.x+"px,"+pan.y+"px) scale("+zoom+")";
 terrain.dataset.zoom=String(zoom);terrain.style.setProperty("--counter-zoom",1/zoom);f.classList.toggle("enlarged",size.width*zoom>f.clientWidth||size.height*zoom>f.clientHeight);
 $("#zoom-in").disabled=zoom>=12;$("#zoom-out").disabled=zoom<=1;
 onViewport({...size,zoom,fieldWidth:f.clientWidth,fieldHeight:f.clientHeight,panX:pan.x,panY:pan.y,dpr:globalThis.devicePixelRatio||1});
}
function resize(){const size=mapSize();if(lastSize?.width>0&&size.width>0){pan.x*=size.width/lastSize.width;pan.y*=size.height/lastSize.height;}transform();}
function focusPoint(c,minZoom=1){if(!c)return;zoom=Math.max(zoom,Math.min(12,minZoom));const size=mapSize();pan={x:(0.5-c.x/100)*size.width*zoom,y:(0.5-c.y/100)*size.height*zoom};transform();}
function focusPin(){focusPoint(location(getSelected())||city("whiterun"));}
function zoomBy(mult,anchor=null){
 const old=zoom;zoom=Math.max(1,Math.min(12,zoom*mult));
 if(anchor){const ratio=zoom/old;pan={x:anchor.x+(pan.x-anchor.x)*ratio,y:anchor.y+(pan.y-anchor.y)*ratio};}transform();
}
$("#zoom-in").onclick=()=>zoomBy(1.35);
$("#zoom-out").onclick=()=>zoomBy(1/1.35);
$("#center").onclick=()=>{zoom=h()?Math.max(zoom,2):1;focusPoint(h()?worldPosition(h(),now()):location(getSelected()));};
$("#field").addEventListener("wheel",e=>{if(isBlocked()||e.target.closest("button,label,input,select,a,#location,#layer-menu,.world-hud,.world-tools"))return;e.preventDefault();const r=$("#field").getBoundingClientRect();zoomBy(e.deltaY<0?1.15:1/1.15,{x:e.clientX-r.left-r.width/2,y:e.clientY-r.top-r.height/2});},{passive:false});
field.addEventListener("pointerdown",e=>{
 if(isBlocked()||e.button!==0||e.target.closest("button,label,input,select,a,.world-hud,.world-tools,#layer-menu,#vital-hud,#location")||touches.has(e.pointerId)||touches.size>=2)return;
 if(touches.size&&e.pointerType!=="touch")return;
 touches.set(e.pointerId,local(e));field.setPointerCapture(e.pointerId);
 if(touches.size===2){suppressed=true;drag=null;pinch=pair();return;}
 suppressed=false;drag={id:e.pointerId,x:e.clientX,y:e.clientY,panX:pan.x,panY:pan.y,moved:false};
});
field.addEventListener("pointermove",e=>{
 if(!touches.has(e.pointerId))return;touches.set(e.pointerId,local(e));
 if(isBlocked()){suppressed=true;drag=null;pinch=null;return;}
 if(touches.size===2){const next=pair();if(pinch&&next){({zoom,pan}=gestureTransform(zoom,pan,pinch.center,next.center,next.span/pinch.span));transform();}pinch=next;return;}
 if(!drag||drag.id!==e.pointerId||suppressed)return;
 const dx=e.clientX-drag.x,dy=e.clientY-drag.y;if(Math.hypot(dx,dy)>7)drag.moved=true;
 if(drag.moved){pan={x:drag.panX+dx,y:drag.panY+dy};transform();}
});
function finish(e,cancel=false){
 if(!touches.has(e.pointerId))return;
 const clicked=!cancel&&!suppressed&&!isBlocked()&&drag?.id===e.pointerId&&!drag.moved;
 touches.delete(e.pointerId);drag=null;pinch=null;suppressed=touches.size>0;
 if(!clicked)return;
 const rect=$("#terrain").getBoundingClientRect();if(!rect.width||!rect.height)return;
 const point={x:100*(e.clientX-rect.left)/rect.width,y:100*(e.clientY-rect.top)/rect.height};
 if(point.x<2||point.x>98||point.y<2||point.y>98)return;onWalk(point);
}
field.addEventListener("pointerup",e=>finish(e));
field.addEventListener("pointercancel",e=>finish(e,true));
field.addEventListener("lostpointercapture",e=>finish(e,true));

 function focusSelected(minZoom=1){zoom=Math.max(minZoom,zoom);focusPin();}
 return {transform,resize,focusPoint,focusPin,focusSelected};
}
