import {nearbyWildlife,wildlifeById,speciesById} from "../../public/wildlife.js";
import {check,log} from "./core.js";
export function wildlifeAction(h,a,now){
 if(a.type!=="wildlife-observe")return null;
 const w=wildlifeById(a.id);
 check(w&&!h.interior,"Существо недоступно.",409);
 check(nearbyWildlife(h,now).some(e=>e.id===w.id),"Существо уже вне поля зрения.",409);
 const seen=h.wildlifeJournal||={};
 const old=seen[w.species];
 check(!old||now-old.last>=30000,"Наблюдение уже записано.",409);
 seen[w.species]={first:old?.first??now,last:now,count:(old?.count||0)+1,region:w.region};
 log(h,now,"Наблюдение: "+speciesById(w.species).name);
 return h;
}
