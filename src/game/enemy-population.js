import {roomPopulationProfiles,roomPopulationProfile} from "../../public/data/dungeon-population.js";
import {buildingById,validInteriorPoint,interiorPath,entryPoint} from "../../public/interiors.js";
import {enemyTypes,ENEMY_CYCLE} from "../../public/data/enemies.js";
import {enemyEquipment} from "../../public/enemy-equipment.js";
import {sites} from "../../public/locations.js";
import {cities,races,distance,validPoint,worldPosition} from "../../public/world.js";
import {enemyActivity,ambientPositions} from "./enemy-ai.js";
import {roadGraph} from "../../public/roads.js";
import {routeSample} from "../../public/route-geometry.js";
import {regionFor,regions} from "../../public/regional-weather.js";
import {preferredEnemies,siteEnemyOverrides} from "../../public/data/location-encounters.js";
import {regionalEcology} from "../../public/data/location-ecology.js";
import {tamrielName,nameHash} from "../../public/data/tamriel-names.js";
import {localProfile} from "../../public/location-development.js";
const hash=s=>{let h=2166136261;for(const c of s)h=Math.imul(h^c.charCodeAt(0),16777619)>>>0;h^=h>>>16;h=Math.imul(h,0x7feb352d);h^=h>>>15;return (h>>>0);};
const pick=(xs,key)=>xs[hash(key)%xs.length];
const dwemer=new Set(["avanch nzel".replaceAll(" ",""),"mzulft","bthardamz","nchuandzel","mzinchaleft","alftand","kagrenzel"]);
const special=Object.freeze({
 bleakfalls:["draugr","bandit"],saarthal:["draugr"],ustengrav:["draugr"],labyrinthian:["draugr","necromancer"],volunruud:["draugr"],
 brokenfang:["vampire"],movarth:["vampire"],haemars:["vampire"],glenmoril:["mage","necromancer"],wolfskull:["necromancer"],
 sightlesspit:["falmer","spider"],shimmermist:["falmer","spider"],bloatedmans:["spriggan","wolf"],shadowgreen:["spriggan","wolf"],
 eldergleam:["spriggan"],bonestrewn:["giant"],greenspring:["spriggan","wolf"],silentmoons:["bandit","outlaw"],robbersgorge:["bandit","outlaw"]
});
function profile(p){
 if(localProfile(p.id)?.roles||cities.some(c=>distance(c,p)<=.8))return null;
 const preferred=preferredEnemies(p);if(preferred!==undefined)return preferred;
 if(dwemer.has(p.id))return ["dwemer","falmer"];
 if(Object.hasOwn(special,p.id))return special[p.id];
 // Author-created roadside shelters and inhabited sites remain safe.
 if(p.origin==="fan"&&["camp","tower","pass"].includes(p.type))return null;
 switch(p.type){
 case "ruin":return ["draugr","skeleton","spider","necromancer"];
 case "fort":case "tower":return ["bandit","outlaw","mage"];
 case "camp":return ["bandit","outlaw"];
 case "cave":return ["dawnstar","winterhold"].includes(p.hold)?["frosttroll","spider","falmer"]:["troll","spider","wolf","bandit"];
 case "grove":return ["spriggan","wolf"];
 case "pass":return ["wolf","troll"];
 default:return null;
 }
}
const anchors=sites.map(p=>({p,types:profile(p)})).filter(x=>x.types);
const protectedPlaces=[...cities,...sites.filter(p=>["village","farm","mine","mill","stronghold","dock"].includes(p.type))];
function roadAnchors(){
 const candidates=[];
 for(const e of roadGraph().edges.filter(e=>e.length>=3))for(const f of [.28,.5,.72]){
  const pos=routeSample(e.points,f).position,hold=regionFor(pos);
  if(!validPoint(pos)||protectedPlaces.some(p=>distance(p,pos)<1.3)||sites.some(p=>distance(p,pos)<.7))continue;
  const id="road-"+e.a+"-"+e.b+"-"+Math.round(f*100);
  candidates.push({p:{...pos,id,hold,name:"Окрестности дороги · "+roadGraph().nodes.get(e.a).name+" — "+roadGraph().nodes.get(e.b).name,road:true},types:["bandit","outlaw",...(hold==="markarth"?["forsworn"]:[]),...regionalEcology[hold].predators]});
 }
 const selected=[];
 for(const hold of Object.keys(regions))for(const c of candidates.filter(c=>c.p.hold===hold).sort((a,b)=>a.p.id.localeCompare(b.p.id))){
  if(selected.filter(x=>x.p.hold===hold).length>=4)break;
  if(selected.every(x=>distance(x.p,c.p)>=1.6))selected.push(c);
 }
 return selected;
}
anchors.push(...roadAnchors());
const first=["Арвен","Берин","Велар","Дален","Эйрин","Ильвар","Келан","Ларен","Мирен","Невар","Орвен","Ралин","Селин","Тарен","Улвен","Фарен"];
const surnames=["Северный Лист","Каменная Тропа","Серый Ветер","Лунная Роща","Старая Дорога","Тихий Холм","Речной Камень","Снежная Ветвь"];
const roles=["Странник","Искатель","Дозорный","Знаток"];

let cachedEpoch=null,cached=null;
function member(p,types,epoch,index){
 const key=p.id+"|"+epoch+"|"+index,type=pick(types,key+":type"),def=enemyTypes[type],humanoid=def.kind==="humanoid";
 const race=humanoid?(type==="forsworn"?2:hash(key+":race")%races.length):null,level=def.min+hash(key+":level")%(def.max-def.min+1);
 const angle=hash(key+":angle")%360*Math.PI/180,offset=.13+(hash(key+":offset")%15)/100;
 const pos={x:p.x+Math.cos(angle)*offset,y:p.y+Math.sin(angle)*offset};
 const position=validPoint(pos)&&!cities.some(c=>distance(c,pos)<=.75)?pos:{x:p.x,y:p.y};
 const id="enemy:"+p.id+":"+epoch+":"+index;
 const generated=enemyEquipment({id,type,level});
 const equipment=generated.label,loadout=Object.freeze({version:generated.version,tier:generated.tier,style:generated.style,equipped:Object.freeze(generated.equipped)});
 const possessions=generated.possessions;
 return Object.freeze({id,type,name:humanoid?tamrielName(race,hash(key+":sex")%2,nameHash(key+":name"),nameHash(key+":family")):def.name,race,sex:humanoid?hash(key+":sex")%2:null,appearance:humanoid?hash(key+":appearance")%16:null,role:humanoid?(type==="forsworn"?"Изгой":type==="bandit"||type==="outlaw"?def.name:pick(roles,key+":role")):null,level,equipment,loadout,possessions:Object.freeze(possessions),position:Object.freeze(position)});
}
export function generateEnemyPopulation(now){
 const epoch=Math.floor(now/ENEMY_CYCLE);
 if(epoch===cachedEpoch&&cached)return cached;
 const groups=anchors.map(({p,types})=>{
  const count=p.road?2+hash(p.id+"|"+epoch+":count")%2:1+hash(p.id+"|"+epoch+":count")%3;
  return Object.freeze({site:p.id,hold:p.hold,name:p.name,road:!!p.road,position:Object.freeze({x:p.x,y:p.y}),members:Object.freeze(Array.from({length:count},(_,i)=>member(p,types,epoch,i)))});
 });
 const counts=Object.fromEntries(Object.keys(enemyTypes).map(id=>[id,0]));for(const g of groups)for(const m of g.members)counts[m.type]++;
 cachedEpoch=epoch;cached=Object.freeze({epoch,until:(epoch+1)*ENEMY_CYCLE,siteCount:groups.length,roadCount:groups.filter(g=>g.road).length,total:groups.reduce((n,g)=>n+g.members.length,0),counts:Object.freeze(counts),groups:Object.freeze(groups)});
 return cached;
}
const roomPoints=new Map(),roomCache=new Map();let roomEpoch=null;
function pointsForRoom(room){if(roomPoints.has(room.id))return roomPoints.get(room.id);const points=[];for(let x=10;x<=90;x+=5)for(let y=15;y<=70;y+=5){const p={x,y};if(validInteriorPoint(room,p)&&interiorPath(room,entryPoint(),p))points.push(p);}roomPoints.set(room.id,points);return points;}
export function roomEnemyPopulation(roomId,now){
 const profile=roomPopulationProfile(roomId);if(!profile)return null;const epoch=Math.floor(now/ENEMY_CYCLE);if(roomEpoch!==epoch){roomEpoch=epoch;roomCache.clear();}if(roomCache.has(roomId))return roomCache.get(roomId);
 const room=buildingById(roomId),p=sites.find(p=>p.id===profile.site),points=pointsForRoom(room),available=[...points],members=[];
 for(let i=0;i<profile.count&&available.length;i++){const m=member({...p,id:roomId},profile.types,epoch,i),pos=available.splice(hash(m.id+":room")%available.length,1)[0];members.push(Object.freeze({...m,building:roomId,position:Object.freeze(pos),activity:"idle"}));}
 const group=Object.freeze({site:roomId,location:p.id,building:roomId,hold:p.hold,name:room.name,position:Object.freeze(entryPoint()),members:Object.freeze(members)});roomCache.set(roomId,group);return group;
}
export function currentEnemy(id,now,roomId=null){if(roomId){const g=roomEnemyPopulation(roomId,now),m=g?.members.find(m=>m.id===id);return m?{epoch:Math.floor(now/ENEMY_CYCLE),until:(Math.floor(now/ENEMY_CYCLE)+1)*ENEMY_CYCLE,site:g.location,member:m}:null;}
if(typeof id!=="string"||id.length>100)return null;const p=generateEnemyPopulation(now);for(const g of p.groups){const m=g.members.find(m=>m.id===id);if(m)return {epoch:p.epoch,until:p.until,site:g.site,member:{...m,...enemyActivity(g,m,now)}};}return null;}
function publicRoomGroup(g){return g?{...g,members:g.members.map(({possessions,...m})=>m)}:null;}
export function enemyPopulationSnapshot(hero,now,visitors=hero?[hero]:[]){
 const p=generateEnemyPopulation(now),point=hero&&!hero.interior?worldPosition(hero,now):null;
 const presence=ambientPositions(visitors,now);
 // Shared movement is derived from world time. Presence changes only the ambient label.
 return {epoch:p.epoch,until:p.until,sampledAt:now,roomCount:roomPopulationProfiles.length,room:hero?.interior?publicRoomGroup(roomEnemyPopulation(hero.interior.building,now)):null,siteCount:p.siteCount,roadCount:p.roadCount,total:p.total,counts:p.counts,nearby:point?p.groups.filter(g=>distance(g.position,point)<=3.5).map(g=>({...g,members:g.members.map(({possessions,...m})=>({...m,...enemyActivity(g,m,now,presence)}))})):[]};
}
