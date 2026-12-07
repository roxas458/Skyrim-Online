import {storyQuests,storyById} from "./data/story-quests.js";
import {npcById} from "./npcs.js";
import {interactionState} from "./proximity.js";
import {availableCount} from "./settlements.js";
import {readingProgress,loreById} from "./books.js";
import {dungeonById,dungeonSummary} from "./dungeons.js";
import {guildById,guildRecord} from "./data/guilds.js";
import {skillValue,skillName} from "./character.js";
import {goods,location} from "./world.js";
import {localProfile} from "./location-development.js";
import {site} from "./locations.js";
export {storyQuests,storyById};
export function storyRecord(h,q){const r=h?.storyProgress?.[q.id];return r&&["active","done"].includes(r.status)?r:null;}
export function storyUnlocked(h,q){return !q.requires||storyRecord(h,storyById(q.requires))?.status==="done";}
export const storyRoute=(q,r)=>q.branches.find(b=>b.id===r?.route);
export function storyStage(q,r){if(!r||r.status!=="active")return null;return r.stage===0?q.first:r.stage===1?storyRoute(q,r)?.stage:r.stage===2?q.last:null;}
export function storyReady(h,s){if(!s)return false;switch(s.kind){
 case "talk":return true;
 case "record":return !!localProfile(s.target)?.record&&Object.hasOwn(h?.localRecords||{},s.target);
 case "survey":return (h?.surveyed||[]).includes(s.target);
 case "gather":return !!site(s.target)?.resource&&Object.hasOwn(h?.siteWork||{},s.target);
 case "supply":return availableCount(h,s.target)>=s.count;
 case "book":return readingProgress(h,s.target)>=s.count;
 case "dungeon":return dungeonSummary(h,dungeonById(s.target)).solved>=s.count;
 case "guild":return !!guildRecord(h,s.target);
 case "skill":return skillValue(h,s.target)>=s.count;
 default:return false;
}}
export function storyContact(h,id,now){const n=npcById(id);return !!n&&!h?.justice?.sentence&&h?.combat?.status!=="active"&&interactionState(h,n,now).canTalk;}
export function storyObjective(h,s){
 if(!s)return "";
 const g=goods.find(g=>g.id===s.target);
 switch(s.kind){
 case "record":return "Прочитать местную запись: "+location(s.target).name;
 case "survey":return "Исследовать: "+location(s.target).name;
 case "gather":return "Собрать местные ресурсы: "+location(s.target).name;
 case "supply":return (g?.name||s.target)+" × "+s.count+" ("+Math.min(s.count,availableCount(h,s.target))+"/"+s.count+")";
 case "book":return "Прочитать «"+loreById(s.target).title+"» ("+readingProgress(h,s.target)+"/"+s.count+")";
 case "dungeon":return dungeonById(s.target).name+" — печати "+dungeonSummary(h,dungeonById(s.target)).solved+"/"+s.count;
 case "guild":return "Вступить: "+guildById(s.target).name;
 case "skill":return skillName(s.target)+" "+skillValue(h,s.target)+"/"+s.count;
 default:return "Поговорить: "+npcById(s.npc).name;
}}
export function storyEnding(q,r){return r?.status==="done"?(storyRoute(q,r)||q).ending:null;}
export function storyReward(q,r){const b=storyRoute(q,r);return b?b.gold+" септ. · "+b.xp+" опыта":q.branches.length?"Зависит от выбора":q.gold+" септ. · "+q.xp+" опыта";}
