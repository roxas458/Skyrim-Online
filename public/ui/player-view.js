import {activeFollower,followerPosition} from "../followers.js";
import {magicVisual} from "../spells.js";
import {worldPosition,location,currentLocation,formatTravel} from "../world.js";
import {routeSample,journeyFraction} from "../route-geometry.js";
export function renderPlayers({$,h,state,now}){
 const layer=$("#player-layer"),hero=h(),players=state.visitors.filter(v=>v.name!==hero?.name&&!v.interior);
 if(hero&&!hero.interior)players.push(hero);
 const wanted=new Set(players.map(v=>v.name));
 for(const node of [...layer.children])if(!wanted.has(node.dataset.player))node.remove();
 for(const player of players){
  let node=[...layer.children].find(n=>n.dataset.player===player.name);
  if(!node){node=document.createElement("div");node.dataset.player=player.name;node.className="world-player";const label=document.createElement("span");label.textContent=player.name;node.append(label);layer.append(node);}
  const fx=magicVisual(player,now());
  node.classList.toggle("magic-aura",fx.aura||fx.light);
  let summon=node.querySelector(".summon-marker");
  if(fx.summon){if(!summon){summon=document.createElement("span");summon.className="summon-marker";node.append(summon);}if(summon.textContent!==fx.summon)summon.textContent=fx.summon;}
  else summon?.remove();
  node.classList.toggle("party-peer",player.name!==hero?.name&&!!state.coop?.party?.members.some(m=>m.id===player.playerId));
  node.classList.toggle("training",player.combat?.status==="active");
  node.classList.toggle("self",player.name===hero?.name);node.classList.toggle("carriage-rider",player.journey?.mode==="carriage");
  const p=worldPosition(player,now());node.style.left=p.x+"%";node.style.top=p.y+"%";
 }
 // Follower markers are separate from player nodes; public peers expose only following state.
 const followers=$("#follower-layer"),travelers=[...players,...(hero?.interior?[hero]:[])],marks=travelers.flatMap(v=>{const c=activeFollower(v),p=followerPosition(v,now());return c&&p&&!p.building?[{key:v.name+":"+c.id,name:c.name,p:p.position,self:v===hero}]:[];});
 const ids=new Set(marks.map(m=>m.key));for(const n of [...followers.children])if(!ids.has(n.dataset.follower))n.remove();
 for(const m of marks){let n=[...followers.children].find(n=>n.dataset.follower===m.key);if(!n){n=document.createElement(m.self?"button":"div");n.className="follower-marker";n.dataset.follower=m.key;n.textContent="◇";n.title=m.name;if(m.self){n.type="button";n.dataset.do="followers-directory";}followers.append(n);}n.style.left=m.p.x+"%";n.style.top=m.p.y+"%";}
 const route=$("#active-route"),j=hero?.journey;
 if(j){const p=worldPosition(hero,now()),target=j.target||location(j.to);const points=j.path?.length>=2?routeSample(j.path,journeyFraction(j,now())).remaining:[p,target];route.setAttribute("points",points.map(p=>p.x+","+p.y).join(" "));route.style.display="";}
 else route.style.display="none";
 $("#world-status").textContent=hero?(hero.interior?"В помещении":j?(j.mode==="carriage"?"На повозке":j.mode==="road"?"По дороге":"В пути")+" · "+formatTravel((j.end-now())/1000):currentLocation(hero)?.name||"Дикая местность"):"Создай персонажа";
 $("#stop-world").disabled=!j;
}
