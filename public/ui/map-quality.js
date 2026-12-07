import {mapSource,mapSourceHD} from "../world.js";
export function wantsHD(width,height,zoom,dpr=1){return Math.max(width*zoom, height*zoom*7168/5888)*Math.min(2,Math.max(1,dpr))>=3000;}
export function createMapQuality({image,warning,status,makeImage=()=>new Image()}){
 let hdRequested=false,active="standard",generation=0;
 function setStatus(s){status.textContent=s;}
 image.referrerPolicy="no-referrer";
 image.addEventListener("load",()=>{image.hidden=false;warning.hidden=true;if(active==="standard")setStatus("Карта · 3584 px");else setStatus("Карта HD · 7168 px");});
 image.addEventListener("error",()=>{if(active==="hd"){active="standard";image.src=mapSource;return;}image.hidden=true;warning.hidden=false;setStatus("Карта недоступна");});
 image.src=mapSource;
 function update({width,height,zoom,dpr=1}){
  if(hdRequested||!wantsHD(width,height,zoom,dpr))return;
  hdRequested=true;const token=++generation,detail=makeImage();
  detail.referrerPolicy="no-referrer";
  setStatus("Загрузка HD…");
  detail.onload=()=>{if(token!==generation)return;active="hd";image.src=mapSourceHD;setStatus("Карта HD · 7168 px");};
  detail.onerror=()=>{if(token!==generation)return;setStatus(image.hidden?"Карта недоступна":"Карта · 3584 px (HD недоступна)");};
  detail.src=mapSourceHD;
 }
 return {update};
}
