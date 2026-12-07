// Read-only fictional world overlay, derived from the shared civil-war snapshot.
import {cities,city,location} from "./world.js";
import {sites} from "./locations.js";
import {holdControl,provinceHold,WAR_SIDES} from "./civil-war.js";
import {buildingById} from "./interiors.js";
const camps=sites.filter(p=>p.type==="camp"&&p.origin==="fan");
const byCamp=new Map(camps.map(p=>[p.id,p]));
export const factionNames=Object.freeze({legion:"Имперский легион",stormcloaks:"Братья Бури",neutral:"Нейтральное управление"});
export function warPlace(state,id){
 const p=location(id),hold=provinceHold(id),h=state?.holds?.[hold];if(!p||!h)return null;
 const capital=!!city(id),camp=byCamp.has(id);
 if(!capital&&!camp)return null;
 const side=holdControl(h.score),recovery=state.phase==="reconstruction";
 const kind=capital?"seat":"camp",status=recovery?"recovery":side==="neutral"?"neutral":"active";
 const title=capital?"Представительство владения":recovery?"Привал восстановления":side==="neutral"?"Общий привал":"Региональный пункт фракции";
 return {id,hold,kind,side,status,title,name:p.name,label:factionNames[side],recovery};
}
export function regionalPresence(state,hold){
 if(!state?.holds?.[hold]||!city(hold))return [];
 return [hold,...camps.filter(p=>p.hold===hold).map(p=>p.id)].map(id=>warPlace(state,id)).filter(Boolean);
}
export function worldPresence(state){return cities.flatMap(c=>regionalPresence(state,c.id));}
export function warBulletin(state,hold){
 const p=warPlace(state,hold);if(!p)return null;
 const h=state.holds[hold],change=(state.history||[]).findLast(e=>e.type==="control"&&e.hold===hold),recent=change&&state.day-change.day<=2;
 const title=p.recovery?"Восстановление владения":recent?"Перемена управления":h.stability<45?"Трудности местных общин":p.side==="neutral"?"Владение сохраняет нейтралитет":"Вести местного представительства";
 const text=p.recovery?"Общественные помещения и привалы служат нуждам жителей.":recent?"В реестре владения отмечена смена принадлежности. Обновлены местные знаки.":h.stability<45?"Жители обсуждают состояние хозяйств и общественных запасов.":p.side==="neutral"?"Общины продолжают обычную жизнь без присоединения к одной из сторон.":"Принадлежность владения: "+p.label+". Местные дела остаются открытыми для путников.";
 return {title,text,day:state.day};
}
export function roomFaction(state,b){
 if(!b)return null;
 if(b.kind==="guild"&&["legion","stormcloaks"].includes(b.guild))return b.guild;
 if(b.kind==="court"&&state?.holds?.[b.place])return holdControl(state.holds[b.place].score);
 return null;
}
export function headquartersFor(side){
 if(!["legion","stormcloaks"].includes(side))return null;
 const b=buildingById("guild-"+side);return b?{id:b.id,place:b.place,name:b.name,side}:null;
}
