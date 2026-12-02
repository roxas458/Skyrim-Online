import {worldPosition,location,currentLocation,formatTravel} from "../world.js";
export function renderPlayers({$,h,state,now}){
 const layer=$("#player-layer"),hero=h(),players=state.visitors.filter(v=>v.name!==hero?.name);
 if(hero)players.push(hero);
 const wanted=new Set(players.map(v=>v.name));
 for(const node of [...layer.children])if(!wanted.has(node.dataset.player))node.remove();
 for(const player of players){
  let node=[...layer.children].find(n=>n.dataset.player===player.name);
  if(!node){node=document.createElement("div");node.dataset.player=player.name;node.className="world-player";const label=document.createElement("span");label.textContent=player.name;node.append(label);layer.append(node);}
  node.classList.toggle("self",player.name===hero?.name);
  const p=worldPosition(player,now());node.style.left=p.x+"%";node.style.top=p.y+"%";
 }
 const route=$("#active-route"),j=hero?.journey;
 if(j){const p=worldPosition(hero,now()),target=j.target||location(j.to);route.setAttribute("x1",p.x);route.setAttribute("y1",p.y);route.setAttribute("x2",target.x);route.setAttribute("y2",target.y);route.style.display="";}
 else route.style.display="none";
 $("#world-status").textContent=hero?(j?"В пути · "+formatTravel((j.end-now())/1000):currentLocation(hero)?.name||"Дикая местность"):"Создай персонажа";
 $("#stop-world").disabled=!j;
}
