// Original dialogue for the fictional Skyrim adaptation. Commanders are desk-based contacts.
import {warSide,holdControl,provinceHold,WAR_SIDES} from "./civil-war.js";
import {campaignRecord} from "./war-campaign.js";
import {atGuildDesk} from "./guilds.js";
import {city} from "./world.js";
import {commanderResidents} from "./data/npcs/commanders.js";
import {npcById} from "./npcs.js";
import {npcMotion} from "./npc-movement.js";
import {interactionState} from "./proximity.js";
import {dragonbornRumour} from "./dragonborn-lore.js";
const officer=(id,side,name,title,values,service,peace)=>Object.freeze({id,side,name,title,values,service,peace});
export const commanders=Object.freeze([
 officer("tullius","legion","Генерал Туллий","Командующий легионом","Империя объединяет земли, которые слишком долго спорили друг с другом. Я хочу, чтобы у людей снова появилось общее будущее.","Служба означает ответственность перед жителями. Начни с присяги и изучи хронику владений.","Теперь важнее восстановить доверие, чем вести прежние споры."),
 officer("rikke","legion","Легат Рикке","Легат","Я родилась в Скайриме. Любовь к родине и служба Империи для меня не противоречат друг другу.","Помни о тех, кто живёт в деревнях. Для них твоя помощь важнее громких обещаний.","У нас много дел: семьи, ремесленные мастерские и дороги нуждаются в заботе."),
 officer("ulfric","stormcloaks","Ульфрик Буревестник","Ярл Истмарка","Я хочу, чтобы жители Скайрима сами определяли будущее своей земли. Другие норды могут видеть это иначе.","Если выбрал нашу сторону, начни с присяги. За словами должны следовать дела.","После окончания раздора придётся жить рядом даже тем, кто не разделял наши взгляды."),
 officer("galmar","stormcloaks","Галмар Каменный Кулак","Советник ярла","Моя верность принадлежит Истмарку и его людям. Каждый должен сам решить, что для него значит Скайрим.","Сначала разберись в делах владений и докажи, что на тебя можно положиться.","Пусть общины вернутся к обычной жизни. Впереди ещё много работы.")
]);
export const commanderById=id=>commanders.find(c=>c.id===id)||null;
export const commandersFor=side=>commanders.filter(c=>c.side===side);
export const audienceTopics=Object.freeze({values:"За что выступает ваша сторона?",service:"Что означает служба?",campaign:"Что дальше в моей кампании?",peace:"Что ждёт Скайрим после войны?",dragonborn:"Что известно о Драконорождённом?"});
export function audienceReason(hero,id,topic,now,source="desk"){
 const c=commanderById(id);
 if(!c||!Object.hasOwn(audienceTopics,topic))return "Тема или собеседник не найдены.";
 if(!hero||hero.journey||hero.combat?.status==="active"||hero.justice?.sentence)return "Разговор сейчас недоступен.";
 if(source==="npc"){const npc=npcById(commanderResidents[id].npcId);if(!npc||!interactionState(hero,npc,now,npcMotion(npc,now)).canTalk)return "Подойди к собеседнику, когда он доступен.";return null;}
 if(source!=="desk"||!atGuildDesk(hero,c.side,now))return "Подойди к столу в штаб-квартире собеседника.";
 return null;
}
export function audienceReply(hero,state,id,topic,now,source="desk"){
 const reason=audienceReason(hero,id,topic,now,source);if(reason)return null;
 const c=commanderById(id),r=campaignRecord(hero);
 let line=c[topic];
 if(topic==="dragonborn")line=dragonbornRumour(npcById(commanderResidents[id].npcId),commanderResidents[id].place,now);
 if(topic==="campaign"){
  if(state.phase==="reconstruction")line=c.peace;
  else if(r.side!==c.side)line=r.side==="neutral"?"Если хочешь присоединиться, сначала поговори с представителем здесь, в штабе.":"Ты уже служишь другой стороне. Твою принадлежность я менять не стану.";
  else if(r.next)line="Твоё звание: "+r.rank+". Следующая глава — «"+r.next.title+"». Место: "+city(r.next.hold).name+".";
  else line=c.peace;
 }
 return {id:c.id,name:c.name,title:c.title,side:c.side,topic,line,source,npcId:commanderResidents[id].npcId};
}
export function factionPresence(state,place){
 const hold=provinceHold(place),h=state?.holds?.[hold];if(!h)return null;
 const control=holdControl(h.score),recovery=state.phase==="reconstruction";
 const label=recovery?"Послевоенное восстановление":control==="neutral"?"Нейтральное управление":WAR_SIDES[control].name;
 const notice=recovery?"Общины возвращаются к обычной жизни.":control==="neutral"?"Во дворе обсуждают независимое управление.":control==="legion"?"В общественных зданиях появились знаки Империи.":"В общественных зданиях появились знаки Братьев Бури.";
 return {hold,control,label,notice,recovery};
}
export function civicVoice(state,npc,motion,hero){
 if(!npc||motion?.travelling)return null;
 const p=factionPresence(state,motion?.place||npc.place);if(!p)return null;
 if(p.recovery)return npc.role==="guard"?"Теперь мы отвечаем за спокойствие жителей и восстановление порядка.":npc.role==="inn"?"За столом снова говорят о ремесле и семье, а не только о войне.":null;
 if(npc.role==="guard"){
  if(p.control==="neutral")return "Двор сохраняет самостоятельность. Наша обязанность — заботиться о порядке.";
  const side=warSide(hero);
  return side===p.control?"Вижу, ты служишь нашей стороне. Законы владения одинаковы для всех.":side==="neutral"?"Ты не обязан выбирать сторону, чтобы посетить наш город.":"Мы придерживаемся разных взглядов. В городе соблюдай местные законы.";
 }
 if(npc.role==="inn")return p.control==="neutral"?"За нашим столом можно услышать мнения обеих сторон.":"У очага спорят о переменах во владении. Люди прежде всего хотят спокойной жизни.";
 if(["merchant","smith","baker"].includes(npc.role)&&state.holds[p.hold].stability<45)return "Торговля стала сложнее. Покупателям и мастерам нужна предсказуемость.";
 return null;
}
