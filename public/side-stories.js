import {sideStories} from "./data/side-stories.js";
import {storyRecord,storyUnlocked,storyStage} from "./story-quests.js";
import {city,location} from "./world.js";
import {npcById} from "./npcs.js";
export const sideStoryStatus=(h,q)=>storyRecord(h,q)?.status||(!storyUnlocked(h,q)?"locked":"available");
export function sideStoryRows(h,hold="all",status="all"){
 return sideStories.filter(q=>(hold==="all"||q.hold===hold)&&(status==="all"||sideStoryStatus(h,q)===status));
}
export function localSideStories(h,place){
 const hold=city(place)?.id||location(place)?.hold;
 return hold?sideStoryRows(h,hold):[];
}
export function sideRumor(h,place,now){
 const pool=localSideStories(h,place).filter(q=>sideStoryStatus(h,q)==="available");
 if(!pool.length)return null;
 return pool[Math.floor(now/1440000)%pool.length]||null;
}
export function sideDialogueStories(h,id){
 return sideStories.filter(q=>storyUnlocked(h,q)&&(storyRecord(h,q)?storyStage(q,storyRecord(h,q)):q.first)?.npc===id);
}
export function sideRecollection(h,id){
 const q=sideStories.filter(q=>q.first.npc===id&&sideStoryStatus(h,q)==="done").at(-1);
 return q?{title:q.title,line:"Я помню, как мы завершили историю «"+q.title+"». Спасибо за помощь."}:null;
}
