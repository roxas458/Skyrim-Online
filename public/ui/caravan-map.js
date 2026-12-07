import {caravans,caravanMotion} from "../caravans.js";
import {location} from "../world.js";
export function createCaravanMap({layer,now,enabled}){
 const nodes=new Map();
 let previous=-Infinity,wasEnabled=null;
 function render(force=false){
  const active=!!enabled(),time=now();
  if(!force&&active===wasEnabled&&Math.abs(time-previous)<100)return;
  wasEnabled=active;previous=time;layer.hidden=!active;
  if(!active)return;
  for(const caravan of caravans){
   const m=caravanMotion(caravan,time);
   let node=nodes.get(caravan.id);
   if(!node){
    node=document.createElement("button");node.type="button";node.className="caravan-marker";
    node.dataset.do="caravan:"+caravan.id;
    const mark=document.createElement("i");mark.setAttribute("aria-hidden","true");mark.textContent="▣";node.append(mark);
    const label=document.createElement("span");node.append(label);layer.append(node);nodes.set(caravan.id,node);
   }
   node.hidden=!m.moving;node.classList.toggle("empty",!m.loaded);node.classList.toggle("delayed",!!m.delayed);
   node.style.left=m.position.x+"%";node.style.top=m.position.y+"%";
   const title=caravan.name+" · "+m.activity+" · "+location(m.to).name;
   node.children[1].textContent=title;node.setAttribute("aria-label",title);
  }
 }
 return {render};
}
