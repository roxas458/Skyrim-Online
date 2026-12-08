// Shared schedule, independent of player membership and the combat system.
import {guildById} from "./data/guilds.js";
import {WORLD_HOUR,WORLD_DAY} from "./world-calendar.js";
import {regionalClimate} from "./regional-weather.js";
import {nameHash} from "./data/tamriel-names.js";
export const FACTION_EPOCH=Date.UTC(2026,11,8,12);
const topics={companions:"Истории соратников",college:"Лекции и открытия",thieves:"Истории Рифтена",legion:"Общественные дела Солитьюда",stormcloaks:"Предания Истмарка"};
export const factionActivities=Object.freeze({meal:"Общая трапеза",meeting:"Собрание участников",study:"Совместное чтение",shelter:"Отдых в тёплом зале"});
export function factionSchedule(npc,now,schedule){
 if(!npc.guildMember||now<FACTION_EPOCH)return null;
 const g=guildById(npc.guildMember),hour=Math.floor(now/WORLD_HOUR)%24;
 if(!g||!schedule.available)return null;
 const w=regionalClimate(now,g.city);
 const work=hour>=8&&hour<18;
 let id=hour===12?"meal":hour===18?"meeting":hour===19?"study":work?"duty":null;
 if(!id&&[6,7,20,21].includes(hour)&&(w.weather==="Северный ветер"||w.weather==="Дождь"||w.temperature<=-12))id="shelter";
 if(!id)return null;
 return {guild:g.id,building:"guild-"+g.id,id,label:factionActivities[id]||npc.guildDuty,topic:topics[g.id],start:Math.floor(now/WORLD_HOUR)*WORLD_HOUR,end:(Math.floor(now/WORLD_HOUR)+1)*WORLD_HOUR,seat:npc.guildSeat};
}
export function factionConversationLines(guild,now){
 const topic=topics[guild],roll=nameHash(guild+":"+Math.floor(now/WORLD_DAY))%3;
 const lines=[
 ["Что обсуждаем сегодня?","Сегодня наша тема — "+topic.toLowerCase()+".","Хорошо, что нашли время поговорить вместе.","Завтра продолжим наши дела."],
 ["Как идут общие дела?","Постепенно всё устраивается. Каждый помогает по-своему.","Пожалуй, стоит записать новые сведения.","Да, пусть останутся в нашем архиве."],
 ["Как приятно встретиться в зале.","У нас всегда есть о чём поговорить.","Расскажешь о новостях нашего края?","Конечно, давай обсудим их вместе."]
 ];
 return lines[roll];
}
