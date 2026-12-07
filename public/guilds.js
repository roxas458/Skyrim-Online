import {guilds,guildById,guildByName,guildRecord,guildRank,rivalGuild} from "./data/guilds.js";
import {city,mapAspect,currentLocation,goods} from "./world.js";
import {interiorRoom,objectsFor,objectNear} from "./interiors.js";
import {availableCount} from "./settlements.js";
import {readingProgress,loreById} from "./books.js";
import {skillValue,skillName} from "./character.js";
import {dungeonById,dungeonSummary} from "./dungeons.js";
import {location} from "./world.js";
import {justiceRecord} from "./data/justice.js";
export {guilds,guildById,guildByName,guildRecord,guildRank,rivalGuild};
export function atGuildDesk(h,id,now){const b=interiorRoom(h);return b?.guild===id&&objectsFor(b).some(o=>o.id==="guild-desk"&&objectNear(h,o,now));}
export function guildJoinStatus(h,g,now){
 if(!g||!h)return "Организация не найдена";
 if(guildRecord(h,g.id))return "Уже состоит";
 const rival=rivalGuild(g.id);
 if(rival&&(guildRecord(h,rival)||h.faction===guildById(rival)?.name))return "Состоит в другой стороне";
 if(justiceRecord(h,g.city).bounty)return "Сначала урегулируй штраф";
 if(!atGuildDesk(h,g.id,now))return "Подойди к столу в штаб-квартире";
 return null;
}
export function chapterProgress(h,g,c){
 const r=guildRecord(h,g.id);if(!c)return 0;
 switch(c.kind){
 case "supply":return Math.min(c.count,availableCount(h,c.target));
 case "book":return Math.min(c.count,readingProgress(h,c.target));
 case "skill":return Math.min(c.count,skillValue(h,c.target));
 case "dungeon":return dungeonSummary(h,dungeonById(c.target)).solved;
 case "field":return r?.field?1:0;
 default:return 0;}
}
export function chapterTarget(c){return c.kind==="supply"?goods.find(i=>i.id===c.target)?.name:c.kind==="book"?loreById(c.target)?.title:c.kind==="skill"?skillName(c.target):c.kind==="dungeon"?dungeonById(c.target)?.name:location(c.target)?.name;}
export function canFieldReport(h,g,c){return c?.kind==="field"&&guildRecord(h,g.id)?.active&&!h.interior&&!h.journey&&currentLocation(h)?.id===c.target;}
