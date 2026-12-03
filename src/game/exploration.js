import {basePosition, nearbySite} from "../../public/world.js";


import {guardianNames, siteCooldown} from "../../public/locations.js";
import {check,log} from "./core.js";
import {addStat} from "./statistics.js";
export function explorationAction(h,action,now){
 const t=action.type;
  if(t==="site-work"||t==="survey"||t==="guardian"){
    const p=nearbySite(basePosition(h));
    check(p&&p.id===action.site,"Сначала доберись до указанной локации.",409);
    if(t==="guardian"){
      check(p.type==="stone"&&Object.hasOwn(guardianNames,action.guardian),"Здесь нельзя выбрать такое благословение.");
      if(h.guardian!==action.guardian){h.guardian=action.guardian;h.guardianProgress=0;log(h,now,"Благословение: "+guardianNames[h.guardian]);}
    }else if(t==="site-work"){
      check(p.resource,"Здесь нет доступного ресурса.");
      h.siteWork||={};
      check(!Object.hasOwn(h.siteWork,p.id)||now-h.siteWork[p.id]>=siteCooldown,"Ресурс ещё не восстановился.",409);
      check(h.vitals.stamina>=10,"Недостаточно выносливости.",409);
      h.vitals.stamina-=10;h.siteWork[p.id]=now;h.inventory[p.resource]=(h.inventory[p.resource]||0)+([5,6,7].includes(h.race)?2:1);h.xp+=3;
      addStat(h,"gathered",[5,6,7].includes(h.race)?2:1);
      log(h,now,"Сбор ресурсов: "+p.name);
    }else{
      check(["fort","ruin","cave","landmark"].includes(p.type),"Здесь недоступно исследование.");
      h.surveyed||=[];check(!h.surveyed.includes(p.id),"Локация уже исследована.",409);
      h.surveyed.push(p.id);h.xp+=12;h.gold+=10;
      log(h,now,"Исследована локация: "+p.name);
    }
    return h;
  }
 return null;
}
