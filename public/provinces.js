import {city,location} from "./world.js";
import {provinceHold,holdControl,WAR_SIDES} from "./civil-war.js";
import {communityPlaces} from "./community-economy.js";
import {actingCourt} from "./war-campaign.js";
import {civicVoice} from "./war-immersion.js";
const clamp=(n,min,max)=>Math.max(min,Math.min(max,n));
// Original fictional administrative contacts, independent of persistent resident IDs.
const names={
 whiterun:["Рунар Серый","Эйдис Полевая"],solitude:["Мира Вейна","Халльд Северный"],markarth:["Ларен Каменный","Сигне Мельничная"],morthal:["Селина Тихая","Эйнар Болотный"],dawnstar:["Альрик Береговой","Хельга Снежная"],winterhold:["Элира Светлая","Вигмар Морской"],windhelm:["Тарен Вельд","Фрида Истмаркская"],riften:["Дален Озёрный","Астрид Лесная"],falkreath:["Норина Лесная","Хальвар Сосновый"]
};
export function provinceCondition(state,place){
 const hold=provinceHold(place),h=state?.holds?.[hold];if(!h)return null;
 const control=holdControl(h.score),last=(state.history||[]).findLast(e=>e.type==="control"&&e.hold===hold),changed=!!last&&state.day-last.day<=2;
 const status=state.phase==="reconstruction"?"recovery":h.stability<45?"hardship":changed?"transition":control==="neutral"?"neutral":"stable";
 const title={recovery:"Восстановление",hardship:"Трудности хозяйства",transition:"Перемена управления",neutral:"Нейтральное владение",stable:"Обычная жизнь"}[status];
 const text={recovery:"Общины восстанавливают хозяйства и открывают общественные помещения.",hardship:"Жители сообщают о нехватке средств на содержание хозяйств. Нужна помощь.",transition:"Местные представители сверяют записи и обсуждают новые решения.",neutral:"Общины сохраняют самостоятельность и обсуждают будущее владения.",stable:"Местные хозяйства продолжают работу, несмотря на общую кампанию."}[status];
 const contact=names[hold]||["Представитель архива","Представитель общины"];
 const prosperityDelta=status==="hardship"?-2:status==="recovery"&&h.stability>=80?1:0;
 const treasuryDelta=status==="hardship"?-6:status==="recovery"&&h.stability>=80?4:0;
 return {hold,control,stability:h.stability,status,title,text,changed,jarl:actingCourt(state,hold)?.jarl,prosperityDelta,treasuryDelta,contacts:[{id:hold+":legion",name:contact[0],side:"legion"},{id:hold+":stormcloaks",name:contact[1],side:"stormcloaks"}]};
}
export function provinceSettlements(hold){return communityPlaces.filter(id=>provinceHold(id)===hold).map(id=>({id,name:location(id).name}));}
export function provinceDialogue(state,npc,motion,hero){
 if(!npc||motion?.travelling)return null;
 const p=provinceCondition(state,motion?.place||npc.place);if(!p)return null;
 const role=npc.role,official=["jarl","steward","guard","thane"].includes(role),trade=["merchant","inn","farmer","miner","worker","smith","baker","tailor","carpenter"].includes(role);
 if(p.status==="hardship")return official?"В казне сейчас мало средств. Община принимает помощь для хозяйств.":trade?"Запасов хватает не на всё. Будем благодарны за продукты и материалы.":"Сейчас людям важнее помощь соседей, чем спор о власти.";
 if(p.status==="recovery")return trade?"Работа постепенно возвращается в привычное русло. Материалы для ремонта пригодятся.":"Кампания завершилась, теперь надо заняться восстановлением.";
 if(hero){const voice=civicVoice(state,npc,motion,hero);if(voice&&p.status!=="transition")return voice;}
 if(p.status==="transition")return official?"Записи о принадлежности владения изменились. Мы продолжаем принимать обращения жителей.":"О переменах много говорят у очага. Надеюсь, местные дела не будут забыты.";
 if(p.control==="neutral")return "Пока наше владение сохраняет нейтралитет. Я больше всего надеюсь на спокойную жизнь.";
 return official?"Сейчас владение находится под влиянием стороны «"+WAR_SIDES[p.control].name+"». Местные дела остаются нашей обязанностью.":trade?"Хозяйство работает. Вести кампании можно узнать у местных представителей.":"У нас обсуждают новости других владений, но повседневные дела продолжаются.";
}
export function applyProvinceEconomy(place,warehouse,state,day){
 if(state?.day!==day)return warehouse;
 const p=provinceCondition(state,place);if(!p||(!p.prosperityDelta&&!p.treasuryDelta))return warehouse;
 const d={...warehouse.development};
 d.prosperity=clamp(d.prosperity+p.prosperityDelta,0,100);d.treasury=clamp(d.treasury+p.treasuryDelta,0,50000);
 if(d.community)d.community={...d.community,wellbeing:clamp(d.community.wellbeing+p.prosperityDelta,0,100)};
 d.provinceImpact={day,status:p.status,treasury:p.treasuryDelta,prosperity:p.prosperityDelta};
 return {...warehouse,development:d};
}
