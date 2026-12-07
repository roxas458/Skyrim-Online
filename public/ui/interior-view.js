import {enemyTypes} from "../data/enemies.js";
import {enemyChallengeDone,canStartEnemyChallenge} from "../enemy-challenges.js";
import {homeStyle,homeCollection,houseCollections} from "../housing.js";
import {activeFollower,followerPosition} from "../followers.js";
import {dungeonProgress} from "../dungeons.js";
import {dungeonFloorMap,dungeonThemes} from "./dungeon-view.js";
import {roomFaction} from "../war-presence.js";
import {roomBannerMarkup} from "./war-presence-view.js";
import {buildingById,buildings,buildingsAt,interiorRoom,interiorPosition,interiorMoving,objectsFor,objectNear,canEnter,DOOR_RADIUS,validInteriorPoint} from "../interiors.js";
import {worldPosition,currentLocation,distance,location} from "../world.js";
import {npcsPresent,npcMotion} from "../npc-movement.js";
import {shopHours} from "../economy.js";
import {interactionState} from "../proximity.js";
const types={"site-room":"Исследуемое помещение",inn:"Таверна",shop:"Торговая лавка",court:"Дворец ярла",home:"Личный дом",hall:"Общий дом",dungeon:"Подземелье",jail:"Камера",guild:"Штаб-квартира"};
const symbols={door:"↟",counter:"▤",hearth:"✧",table:"▥",bed:"▣",shelf:"▤",crate:"▧",throne:"♜",bench:"▭",chest:"▣",tablet:"▤",rune:"✧",pillar:"▧",gate:"↟",altar:"◇"};
export function buildingDirectory(place,hero,time,esc,btn){
 return '<div class="building-directory">'+buildingsAt(place).map(b=>{const owned=b.kind!=="home"||hero?.properties?.[place],open=b.kind!=="shop"&&b.kind!=="inn"||shopHours({id:b.kind==="shop"?"local":"inn"},time).available;return '<article><div><small>'+types[b.kind]+'</small><b>'+esc(b.name)+'</b><small>'+(!owned?"Не приобретён":open?"Доступно":"Закрыто")+'</small></div>'+btn("К двери","building:"+b.id)+'</article>';}).join("")+'</div>';
}
export function buildingDetails(b,hero,time,esc,btn){
 const local=canEnter(hero,b),near=local&&distance(worldPosition(hero,time),b.door)<=DOOR_RADIUS,open=b.kind!=="shop"&&b.kind!=="inn"||shopHours({id:b.kind==="shop"?"local":"inn"},time).available;
 return '<p>'+esc(location(b.place).name)+' · '+types[b.kind]+'</p><p>'+(!open?"Сейчас дверь закрыта.":b.kind==="home"&&!hero?.properties?.[b.place]?"Сначала приобрети этот дом у управителя.":near?"Ты у двери. Можно войти.":local?"Подойди к двери, чтобы войти.":"Сначала прибудь в поселение пешком или на повозке.")+'</p><div class="dlg-actions">'+(near&&open?btn("Войти","building-enter:"+b.id,"btn"):local?btn("Подойти к двери","building-approach:"+b.id,"btn"):"")+(hero?.interior?btn("Вернуться в помещение","interior-return"):btn("Показать дверь","building-focus:"+b.id))+'</div>';
}
export function buildingPins(place,hero,esc){return (place==="all"?buildings:buildingsAt(place)).map(b=>'<button type="button" class="building-pin" data-do="building:'+b.id+'" title="'+esc(b.name)+'" aria-label="'+esc(b.name)+'" style="left:'+b.door.x+'%;top:'+b.door.y+'%">⌂</button>').join("");}
export function roomMarkup(b,hero,esc,war=null){
 const furn=hero.properties?.[b.place]?.furnishings||[];
 const dungeon=b.kind==="dungeon";
 return '<div class="room-heading"><small>'+esc(location(b.place).name)+' · '+types[b.kind]+'</small><h2>'+esc(b.name)+'</h2><p>Нажми на пол для движения или на предмет, чтобы подойти и взаимодействовать.</p></div><div class="room-plan'+(dungeon?" dungeon-plan "+b.theme:b.local?" local-room local-"+b.theme:b.kind==="home"?" home-style-"+homeStyle(hero,b.place):"")+'" data-room-plan aria-label="План помещения"><div class="room-floor"></div><div class="room-rug"></div>'+roomBannerMarkup(roomFaction(war,b),esc)+(dungeon?dungeonFloorMap(b,hero,esc):"")+objectsFor(b).map(o=>'<button class="room-object room-'+o.type+(b.kind==="home"&&["library","display"].includes(o.id)?(furn.includes(o.id)?" furnished":" unfurnished"):"")+'" type="button" data-do="interior-object:'+o.id+'" style="left:'+o.x+'%;top:'+o.y+'%;width:'+o.w+'%;height:'+o.h+'%" title="'+esc(o.name)+'" aria-label="'+esc(o.name)+'"><i aria-hidden="true">'+symbols[o.type]+'</i><span>'+esc(o.name)+'</span></button>').join("")+'<div class="room-actors"></div><div class="room-self"><i></i><span></span></div></div><div class="room-footer"><span id="room-status"></span><button id="room-stop" type="button" data-do="stop-walk" disabled>Стоп</button>'+(dungeon&&b.floor>0?'<button type="button" data-do="interior-object:up">На предыдущий уровень</button>':'<button type="button" data-do="interior-object:exit">Дверь · Выход</button>')+''+(["dungeon","site-room"].includes(b.kind)?'<button data-do="enemy-room">Существа в зале</button>':"")+(b.kind==="jail"?'<button data-do="justice-directory">Срок и штраф</button>':b.kind==="court"?'<button data-do="justice-directory">Правосудие</button>':b.kind==="guild"?'<button data-do="guild-info:'+b.guild+'">Организация</button>':"")+'<button type="button" data-do="cross-toggle">Меню · Tab</button></div>'+(b.kind==="home"?'<p class="room-furnishings">Обустройство: '+esc(furn.length?furn.map(id=>({bedroom:"Спальня",kitchen:"Кухонный уголок",study:"Кабинет",library:"Библиотека",display:"Витрина",hearth:"Очаг"})[id]||id).join(" · "):"Базовая обстановка")+'</p>':"");
}
export function createInteriorView({root,pins,terrain,hero,visitors,enemyData=()=>null,partyIds=()=>[],warState=()=>null,now,esc,visible,selected,walk,speaker}){
 let room=null,last=0,pinKey="";
 root.addEventListener("click",e=>{if(e.target.closest("button"))return;const floor=e.target.closest("[data-room-plan]");if(!floor)return;const b=interiorRoom(hero());if(!b)return;const r=floor.getBoundingClientRect(),p={x:Math.round((e.clientX-r.left)/r.width*20)*5,y:Math.round((e.clientY-r.top)/r.height*20)*5};if(validInteriorPoint(b,p))walk(p);});
 function render(force=false){
 const t=now(),wall=Date.now();if(!force&&wall-last<120)return;last=wall;
 const h=hero(),b=interiorRoom(h),shown=visible()&&!!b;
 document.body.classList.toggle("inside-building",!!b);root.classList.toggle("dungeon-world",b?.kind==="dungeon");root.classList.toggle("justice-jail",b?.kind==="jail");root.classList.toggle("guild-hall",b?.kind==="guild");root.hidden=!shown;
 const zoom=Number(terrain.dataset.zoom||1),key=zoom>=6&&!b?"all":"";
 if(key!==pinKey){pinKey=key;pins.innerHTML=key?buildingPins(key,h,esc):"";}
 if(!shown){room=null;return;}
 const signature=b.id+":"+String(roomFaction(warState(),b))+":"+JSON.stringify(b.kind==="dungeon"?dungeonProgress(h,b):b.kind==="home"?[h.properties?.[b.place]?.furnishings||[],homeStyle(h,b.place),h.properties?.[b.place]?.collections||{}]:[]);
 if(room!==signature){root.innerHTML=roomMarkup(b,h,esc,warState());room=signature;}
 const self=root.querySelector(".room-self"),p=interiorPosition(h,t);self.style.left=p.x+"%";self.style.top=p.y+"%";self.querySelector("span").textContent=h.name;self.classList.toggle("seated",!!h.interior.seated);
 for(const o of objectsFor(b)){const button=root.querySelector('[data-do="interior-object:'+o.id+'"]');button.classList.toggle("near",objectNear(h,o,t));if(o.action==="site-record")button.classList.toggle("read-record",Object.hasOwn(h.localRecords||{},b.place));if(b.kind==="dungeon"){const p=dungeonProgress(h,b);button.classList.toggle("sealed",(o.id==="down"||o.id==="chest")&&!p.solved);button.classList.toggle("claimed",o.id==="chest"&&p.claimed);if(o.id.startsWith("rune-"))button.classList.toggle("lit",b.runes.slice(0,p.step).includes(o.id.slice(5)));}}
 const actors=(["dungeon","jail"].includes(b.kind)?[]:npcsPresent(b.place,t)).map(n=>({n,m:npcMotion(n,t)})).filter(({m})=>m.interior?.building===b.id).map(({n,m})=>({id:n.id,name:n.name,p:m.interior.position,near:interactionState(h,n,t,m).canTalk,npc:true}));
 if(!["home","jail"].includes(b.kind))for(const v of visitors())if(v.name!==h.name&&v.interior?.building===b.id)actors.push({id:"player:"+v.name,name:v.name,p:interiorPosition(v,t),npc:false,party:partyIds().includes(v.playerId)});
 if(b.kind==="dungeon"){const label=root.querySelector(".dungeon-peer-count");if(label)label.textContent="На уровне: "+(actors.length+1);}
 for(const v of [h,...visitors().filter(v=>v.name!==h.name&&!["home","jail"].includes(b.kind))]){const c=activeFollower(v),p=followerPosition(v,t);if(c&&p?.building===b.id)actors.push({id:"follower:"+v.name+":"+c.id,name:c.name,p:p.position,npc:false,follower:true,own:v===h});}
 const packet=enemyData(),group=packet?.room;
 if(group?.building===b.id)for(const m of group.members){if(m.shared?.complete||m.respawnAt>packet.sampledAt||enemyChallengeDone(h,m.id,packet.epoch))continue;actors.push({id:m.id,name:m.name,p:m.position,enemy:true,near:canStartEnemyChallenge(h,m,packet.epoch,t),symbol:enemyTypes[m.type].symbol});}
 const layer=root.querySelector(".room-actors"),ids=new Set(actors.map(a=>a.id));
 for(const node of [...layer.children])if(!ids.has(node.dataset.actor))node.remove();
 for(const a of actors){let node=[...layer.children].find(n=>n.dataset.actor===a.id);if(!node){node=document.createElement(a.npc||a.own||a.enemy?"button":"div");node.dataset.actor=a.id;node.className="room-actor"+(a.npc?" npc":" peer");if(a.npc||a.own||a.enemy){node.type="button";node.dataset.do=a.enemy?"enemy-room":a.own?"followers-directory":"npc-interact:"+a.id;if(a.enemy)node.textContent=a.symbol;}const label=document.createElement("span");label.textContent=a.name;node.append(label);layer.append(node);}node.style.left=a.p.x+"%";node.style.top=a.p.y+"%";node.classList.toggle("enemy-actor",!!a.enemy);node.classList.toggle("follower-actor",!!a.follower);node.classList.toggle("party-peer",!!a.party);node.classList.toggle("near",!!a.near);node.classList.toggle("speaking",a.id===speaker());}
 root.querySelector("#room-stop").disabled=!interiorMoving(h,t);
 root.querySelector("#room-status").textContent=interiorMoving(h,t)?"В помещении · идёшь":h.interior.seated?"Сидишь у "+objectsFor(b).find(o=>o.id===h.interior.seated)?.name.toLowerCase():"В помещении · свободное движение";
 }
 return {render};
}
