import {nearbyWildlife,wildlifeById,speciesById} from "../../public/wildlife.js";
import {check,log} from "./core.js";
export function wildlifeAction(h,a,now){
 if(a.type!=="wildlife-observe")return null;
 const w=wildlifeById(a.id);
 check(w&&!h.interior,"Существо недоступно.",409);
 const observed=nearbyWildlife(h,now).find(e=>e.id===w.id);check(observed,"Существо уже вне поля зрения.",409);
 const seen=h.wildlifeJournal||={};
 const old=seen[w.species];
 check(!old||now-old.last>=30000,"Наблюдение уже записано.",409);
 seen[w.species]={first:old?.first??now,last:now,count:(old?.count||0)+1,region:w.region,activity:observed.activity,reaction:observed.reaction?.id||null};
 log(h,now,"Наблюдение: "+speciesById(w.species).name);
 return h;
}
