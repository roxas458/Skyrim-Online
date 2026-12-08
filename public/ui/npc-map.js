import {npcMapEntries,npcAnchors} from "../npc-movement.js";
import {households} from "../households.js";
import {layerViewport,setMarkerPosition,setText,setAttr} from "./map-viewport.js";
// Reuse DOM nodes, update at 10 Hz. No NPC-specific network requests.
export function createNpcMap({layer,terrain,now,enabled,speaker=()=>null}){
 const nodes=new Map();
 let previous=-Infinity,lastZoom=0,lastEnabled=null;
 function render(force=false){
  const active=!!enabled(),zoom=Number(terrain.dataset.zoom)||1,time=now();
  if(!force&&active===lastEnabled&&zoom===lastZoom&&Math.abs(time-previous)<100)return;
  previous=time;lastZoom=zoom;lastEnabled=active;
  layer.hidden=!active;
  if(!active)return;
  const inViewport=layerViewport(layer);
  const homes=zoom>=8?households.map(h=>({kind:"household",id:h.id,name:h.name,position:npcAnchors(h.members[0]).home})):[];
  const entries=[...homes.filter(e=>inViewport(e.position)),...npcMapEntries(time,zoom,inViewport)],wanted=new Set(entries.map(e=>e.id));
  for(const [id,node] of nodes)if(!wanted.has(id)){node.remove();nodes.delete(id);}
  for(const entry of entries){
   let node=nodes.get(entry.id);
   if(!node){
    node=document.createElement("button");node.type="button";
    node.className=entry.kind==="cluster"?"npc-map-cluster":entry.kind==="household"?"npc-map-home":"npc-map-person";
    node.dataset.do=entry.kind==="cluster"?"npc-focus:"+entry.place:entry.kind==="household"?"household:"+entry.id:"npc-map:"+entry.id;
    const mark=document.createElement("i");mark.setAttribute("aria-hidden","true");node.append(mark);
    const label=document.createElement("span");node.append(label);
    layer.append(node);nodes.set(entry.id,node);
   }
   const [mark,label]=node.children;
   setMarkerPosition(node,entry.position);
   if(entry.kind==="household"){
    setText(mark,"⌂");setText(label,entry.name);setAttr(node,"aria-label","Домохозяйство: "+entry.name);
   }else if(entry.kind==="cluster"){
    setText(mark,String(entry.count));
    setText(label,entry.name+" · "+entry.count+"/"+entry.total);
    node.classList.toggle("quiet",entry.count===0);
    setAttr(node,"aria-label",entry.name+": жители "+entry.count+" из "+entry.total+". Приблизить");
   }else{
    setText(mark,entry.role==="Охотник"?"♧":entry.role==="Исследователь"?"✎":entry.role==="Странствующий дозорный"?"♜":entry.fieldTrip||entry.trip?.mode==="wilderness"?"✧":entry.travelling?"◇":entry.moving?"›":"•");
    node.classList.toggle("travelling",!!entry.travelling);node.classList.toggle("guest",!!entry.guest);node.classList.toggle("migrant",!!entry.trip?.migration);
    setText(label,entry.name+" · "+(entry.behavior?.label||(entry.travelling?entry.location:entry.routine?.label||entry.activity)));
    node.classList.toggle("speaking",entry.id===speaker());node.classList.toggle("moving",entry.moving);node.classList.toggle("resting",!entry.available);node.classList.toggle("alert",["alert","caution"].includes(entry.behavior?.id));
    setAttr(node,"aria-label",entry.name+", "+entry.role+", "+entry.activity);
   }
  }
 }
 return {render};
}
