import {activeFollower,followerPosition} from "../followers.js";
import {magicVisual} from "../spells.js";
import {worldPosition,location,currentLocation,formatTravel} from "../world.js";
import {routeSample,journeyFraction} from "../route-geometry.js";
import {setMarkerPosition,setText,setAttr} from "./map-viewport.js";
export function renderPlayers({$,h,state,now}){
 const time=now(),layer=$("#player-layer"),hero=h(),players=state.visitors.filter(v=>v.name!==hero?.name&&!v.interior);
 if(hero&&!hero.interior)players.push(hero);
 const wanted=new Set(players.map(v=>v.name));
 const playerNodes=new Map();for(const node of layer.children)playerNodes.set(node.dataset.player,node);
 for(const [id,node] of playerNodes)if(!wanted.has(id))node.remove();
 for(const player of players){
  let node=playerNodes.get(player.name);
  if(!node){node=document.createElement("div");node.dataset.player=player.name;node.className="world-player";const label=document.createElement("span");label.textContent=player.name;node.append(label);layer.append(node);}
  const fx=magicVisual(player,time);
  node.classList.toggle("magic-aura",fx.aura||fx.light);
  let summon=node.querySelector(".summon-marker");
  if(fx.summon){if(!summon){summon=document.createElement("span");summon.className="summon-marker";node.append(summon);}if(summon.textContent!==fx.summon)summon.textContent=fx.summon;}
  else summon?.remove();
  node.classList.toggle("party-peer",player.name!==hero?.name&&!!state.coop?.party?.members.some(m=>m.id===player.playerId));
  node.classList.toggle("training",player.combat?.status==="active");
  node.classList.toggle("self",player.name===hero?.name);node.classList.toggle("carriage-rider",player.journey?.mode==="carriage");
  setMarkerPosition(node,worldPosition(player,time));
 }
 // Follower markers are separate from player nodes; public peers expose only following state.
 const followers=$("#follower-layer"),travelers=[...players,...(hero?.interior?[hero]:[])],marks=travelers.flatMap(v=>{const c=activeFollower(v),p=followerPosition(v,time);return c&&p&&!p.building?[{key:v.name+":"+c.id,name:c.name,p:p.position,self:v===hero}]:[];});
 const ids=new Set(marks.map(m=>m.key)),followerNodes=new Map([...followers.children].map(n=>[n.dataset.follower,n]));for(const [id,n] of followerNodes)if(!ids.has(id))n.remove();
 for(const m of marks){let n=followerNodes.get(m.key);if(!n){n=document.createElement(m.self?"button":"div");n.className="follower-marker";n.dataset.follower=m.key;n.textContent="◇";n.title=m.name;if(m.self){n.type="button";n.dataset.do="followers-directory";}followers.append(n);}setMarkerPosition(n,m.p);}
 const route=$("#active-route"),j=hero?.journey;
 if(j){const p=worldPosition(hero,time),target=j.target||location(j.to);const points=j.path?.length>=2?routeSample(j.path,journeyFraction(j,time)).remaining:[p,target];setAttr(route,"points",points.map(p=>p.x+","+p.y).join(" "));route.style.display="";}
 else route.style.display="none";
 setText($("#world-status"),hero?(hero.interior?"В помещении":j?(j.mode==="carriage"?"На повозке":j.mode==="road"?"По дороге":"В пути")+" · "+formatTravel((j.end-time)/1000):currentLocation(hero)?.name||"Дикая местность"):"Создай персонажа");
 $("#stop-world").disabled=!j;
}
