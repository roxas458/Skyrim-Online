import {validPoint, pointOf, distance, worldPosition, nearbyCity, walkingSeconds, location, nearbySite, nearbyLocation, SPRINT_MULTIPLIER} from "../../public/world.js";
import {check,log} from "./core.js";
import {survivalCanSprint} from "../../public/survival.js";
import {npcById} from "../../public/npcs.js";
import {approachPoint,interactionState} from "../../public/proximity.js";
import {recordLeg,addStat} from "./statistics.js";
function settle(h, position, now, exact=false) {
  recordLeg(h,position);
  const at=nearbyCity(position);
  h.position=pointOf(exact?position:at||position); h.journey=null;
  if(at){h.place=at.id; if(!h.visited.includes(at.id)) h.visited.push(at.id); log(h,now,"Прибытие в "+at.name);}
  else {
    const landmark=nearbySite(position);
    if(landmark){
      if(!exact)h.position=pointOf(landmark);h.discovered||=[];
      if(!h.discovered.includes(landmark.id)){h.discovered.push(landmark.id);h.xp+=8;log(h,now,"Открыта локация: "+landmark.name);}
      else log(h,now,"Прибытие: "+landmark.name);
    }else log(h,now,"Остановка в пути");
  }
}
export function arrive(h,now) {
  if(h.journey && h.journey.end<=now){settle(h,worldPosition(h,h.journey.end),now,!!h.journey.exact);return true;}
  return false;
}
export function travelAction(h,action,now){
 const t=action.type;
  if(t==="sprint"){
    check(h.journey && !h.journey.sprint,"Сначала начни обычное движение.",409);
    check(survivalCanSprint(h,now),"Герою нужно восстановить силы перед бегом.",409);
    check(h.vitals.stamina>=25,"Недостаточно выносливости.",409);
    const from=worldPosition(h,now),target=h.journey.target||location(h.journey.to);
    recordLeg(h,from);
    h.vitals.stamina-=25;
    h.position=pointOf(from);
    h.journey={...h.journey,from:pointOf(from),target:pointOf(target),start:now,end:now+Math.max(1000,Math.ceil(walkingSeconds(from,target,h.race)/SPRINT_MULTIPLIER)*1000),sprint:true};
    return h;
  }
  if(t==="walk"||t==="travel"||t==="stop"||t==="approach-npc"){
    const from=worldPosition(h,now);
    if(t==="stop"){check(h.journey,"Герой уже остановился.",409);settle(h,from,now,true);return h;}
    let dest=t==="travel"?location(action.to):action.point;
    if(t==="approach-npc"){
      const npc=typeof action.npc==="string"&&npcById(action.npc);
      check(npc,"Житель не найден.");
      const s=interactionState(h,npc,now);
      check(s.canApproach,"Подойди к поселению или дождись свободного жителя.",409);
      dest=approachPoint(h,npc,now);
      check(dest,"Житель перемещается. Попробуй подойти чуть позже.",409);
    }
    check(validPoint(dest),"Выбери точку внутри карты.");
    const exact=t!=="travel",target=pointOf(exact?dest:nearbyLocation(dest)||dest);
    check(distance(from,target)>0.05,"Ты уже в этой точке.");
    recordLeg(h,from);addStat(h,"journeys",1);
    h.position=pointOf(from);
    h.journey={exact,to:nearbyLocation(target)?.id||null,from:pointOf(from),target,start:now,end:now+walkingSeconds(from,target,h.race)*1000};
    return h;
  }
 return null;
}
