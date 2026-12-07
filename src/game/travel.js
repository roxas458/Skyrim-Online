import {validPoint, pointOf, distance, worldPosition, nearbyCity, walkingSeconds, location, nearbySite, nearbyLocation, SPRINT_MULTIPLIER} from "../../public/world.js";
import {check,log} from "./core.js";
import {survivalCanSprint} from "../../public/survival.js";
import {npcById} from "../../public/npcs.js";
import {approachPoint,interactionState} from "../../public/proximity.js";
import {recordLeg,addStat} from "./statistics.js";
import {planRoadTrip,roadSeconds,carriageQuote,carriageStops,roadJunctions,CARRIAGE_SPEED} from "../../public/roads.js";
import {routeSample,journeyFraction,routeLength} from "../../public/route-geometry.js";
function settle(h, position, now, exact=false) {
  recordLeg(h,position,now);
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
    check(h.journey && !h.journey.sprint&&h.journey.mode!=="carriage","Сначала начни обычное движение.",409);
    check(survivalCanSprint(h,now),"Герою нужно восстановить силы перед бегом.",409);
    check(h.vitals.stamina>=25,"Недостаточно выносливости.",409);
    const from=worldPosition(h,now),target=h.journey.target||location(h.journey.to);
    const path=h.journey.path?routeSample(h.journey.path,journeyFraction(h.journey,now)).remaining:null;
    recordLeg(h,from,now);
    h.vitals.stamina-=25;
    h.position=pointOf(from);
    h.journey={...h.journey,from:pointOf(from),target:pointOf(target),start:now,path:path?.length>=2?path:undefined,end:now+Math.max(1000,Math.ceil((path?roadSeconds(routeLength(path),h.race):walkingSeconds(from,target,h.race))/SPRINT_MULTIPLIER)*1000),sprint:true};
    return h;
  }
  if(t==="carriage"){
    const from=nearbyCity(h.position||location(h.place));check(!h.journey&&from&&carriageStops.includes(from.id),"Повозка доступна на городской стоянке.",409);
    const trip=carriageQuote(from.id,action.to);check(trip,"Нет такого рейса.",409);check(h.gold>=trip.price,"Недостаточно септимов.",409);
    const origin=worldPosition(h,now),target=pointOf(location(action.to)),path=[origin,...trip.points];h.gold-=trip.price;addStat(h,"journeys",1);addStat(h,"carriageTrips",1);
    h.journey={mode:"carriage",exact:false,to:action.to,from:origin,target,path,start:now,end:now+Math.max(trip.seconds,Math.ceil(routeLength(path)/CARRIAGE_SPEED))*1000};log(h,now,"Поездка на повозке: "+location(action.to).name);return h;
  }
  if(t==="walk"||t==="travel"||t==="stop"||t==="approach-npc"||t==="road-waypoint"){
    const from=worldPosition(h,now);
    if(t==="stop"){check(h.journey,"Герой уже остановился.",409);settle(h,from,now,true);return h;}
    let dest=t==="travel"?location(action.to):t==="road-waypoint"?roadJunctions.find(p=>p.id===action.to):action.point;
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
    const plan=t==="travel"||t==="road-waypoint"?planRoadTrip(from,target):null;
    recordLeg(h,from,now);addStat(h,"journeys",1);
    h.position=pointOf(from);
    h.journey={exact,mode:plan?"road":"walk",to:nearbyLocation(target)?.id||null,from:pointOf(from),target,...(plan?{path:plan.points,roadNodes:plan.ids}:{}),start:now,end:now+(plan?roadSeconds(plan.length,h.race):walkingSeconds(from,target,h.race))*1000};
    return h;
  }
 return null;
}
