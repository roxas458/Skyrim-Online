// Ambient fantasy-camp simulation. World-clock only; no targeting, pursuit,
// combat decisions or changes to the existing encounter mechanics.
import {activityProfiles} from "../../public/data/enemy-behavior.js";
import {enemyTypes,ENEMY_CYCLE} from "../../public/data/enemies.js";
import {calendarAt,WORLD_HOUR} from "../../public/world-calendar.js";
import {regionalClimate} from "../../public/regional-weather.js";
import {mapAspect,distance} from "../../public/world.js";
import {nameHash} from "../../public/data/tamriel-names.js";
export const ENEMY_ROUTINE_EPOCH=Date.UTC(2026,11,8,12);
const SLOT=WORLD_HOUR,arrive=18000;
const lerp=(a,b,f)=>({x:a.x+(b.x-a.x)*f,y:a.y+(b.y-a.y)*f});
const offsets={resting:[.28,0],meal:[.32,1],chat:[.2,2],study:[.45,3],shelter:[.25,4],roaming:[.83,5],dormant:[.15,0],idle:[.25,1]};
const scripts=[
 ["Как прошёл день?","Ничего необычного. Хочется отдохнуть у огня."],
 ["Давно не было ясного неба.","Да, погода в этих краях переменчива."],
 ["Есть что почитать?","В старых книгах немало историй о Скайриме."]
];
function plan(group,member,time,radius){
 const hour=calendarAt(time).hour,weather=regionalClimate(time,group.hold),profile=activityProfiles[member.type],humanoid=enemyTypes[member.type].kind==="humanoid";
 const peers=group.members.filter(m=>enemyTypes[m.type].kind==="humanoid").sort((a,b)=>a.id.localeCompare(b.id));
 const index=peers.findIndex(m=>m.id===member.id),pair=peers.slice(Math.floor(index/2)*2,Math.floor(index/2)*2+2),night=hour<6||hour>=22,bad=weather.weather==="Дождь"||weather.weather==="Северный ветер"||weather.temperature<=-12;
 const roll=nameHash(member.id+":"+Math.floor(time/SLOT));
 let activity,reason,partner=null;
 if(profile==="construct"){activity=hour%3===0?"idle":"roaming";reason="Работа древнего механизма";}
 else if(profile==="quiet"){activity=hour%4===0?"roaming":"dormant";reason="Распорядок древних руин";}
 else if(humanoid){
  const rest=profile==="nocturnal"?!night:night;
  if(rest){activity="resting";reason=profile==="nocturnal"?"Дневной отдых":"Ночной отдых";}
  else if(bad){activity="shelter";reason=weather.weather+" · "+weather.temperature+" °C";}
  else if(hour===7||hour===12||hour===19){activity="meal";reason="Время трапезы";}
  else if(pair.length===2&&hour%4===2&&pair.every(m=>activityProfiles[m.type]===profile)){activity="chat";partner=pair.find(m=>m.id!==member.id)?.id;reason="Общий отдых";}
  else if(["mage","necromancer"].includes(member.type)){activity="study";reason="Читает старые тексты";}
  else{activity=roll%2?"roaming":"idle";reason="Повседневные дела";}
 }else if(profile==="nocturnal"&&!night){activity="resting";reason="Дневной отдых";}
 else if(bad){activity="shelter";reason=weather.weather+" · "+weather.temperature+" °C";}
 else{activity=roll%3?"roaming":"resting";reason="Обычный цикл активности";}
 const [factor,direction]=offsets[activity],angle=(nameHash(group.site+":ambient")%360)*Math.PI/180+direction*Math.PI/3;
 const center={x:group.position.x+Math.cos(angle)*radius*factor/mapAspect,y:group.position.y+Math.sin(angle)*radius*factor};
 // Small individualized offsets within the same bounded fictional location.
 const spread=radius*.11,a=(nameHash(member.id+":spot")%360)*Math.PI/180;
 const target={x:center.x+Math.cos(a)*spread/mapAspect,y:center.y+Math.sin(a)*spread};
 return {activity,reason,target,partner,weather:weather.weather};
}
export function routineMotion(group,member,now,radius,initial,positions=[]){
 const epochStart=Math.floor(now/ENEMY_CYCLE)*ENEMY_CYCLE,start=Math.floor(now/SLOT)*SLOT;
 const current=plan(group,member,start,radius),previous=start===epochStart?initial:plan(group,member,start-SLOT,radius).target;
 const progress=Math.min(1,(now-start)/arrive),position=lerp(previous,current.target,progress);
 const moving=progress<1&&distance(previous,current.target)>1e-8;
 const routine={activity:current.activity,reason:current.reason,weather:current.weather,destination:current.target,until:start+SLOT,moving};
 if(!moving&&current.partner){
  const partner=group.members.find(m=>m.id===current.partner);
  const p=plan(group,partner,start,radius);
  if(p.partner===member.id&&p.activity==="chat"){
   const pair=[member.id,partner.id].sort(),lines=scripts[nameHash(pair.join(":")+":"+start)%scripts.length];
   const turn=Math.floor((now-start-arrive)/7000)%2;
   routine.conversation={id:group.site+":"+start+":"+pair.join(":"),partner:partner.id,partnerName:partner.name,speaker:pair[turn],line:lines[turn]};
  }
 }
 return {position,activity:positions.some(p=>distance(p,position)<=.42)?"aware":moving?"roaming":current.activity,routine};
}
