import {followers,followerById} from "./data/followers.js";
import {city,location,currentLocation,worldPosition,distance,validPoint,goods} from "./world.js";
import {interiorRoom,interiorPosition,interiorMoving,interiorDistance,validInteriorPoint} from "./interiors.js";
import {availableCount} from "./settlements.js";
import {readingProgress,loreById} from "./books.js";
import {dungeonById,dungeonRoomById,dungeonProgress} from "./dungeons.js";
export {followers,followerById};
const point=p=>({x:p.x,y:p.y});
export function followerRecord(h,id){const c=followerById(id);if(!c)return null;const r=h?.followerRecords?.[id];if(!r)return null;return {trust:Math.max(0,Math.min(20,Number.isInteger(r.trust)?r.trust:0)),inventory:Object.fromEntries(goods.filter(g=>Number.isSafeInteger(r.inventory?.[g.id])&&r.inventory[g.id]>0).map(g=>[g.id,r.inventory[g.id]])),quest:r.quest==="done"?"done":"active",lastTalkDay:Number.isSafeInteger(r.lastTalkDay)?r.lastTalkDay:null};}
export function activeFollower(h){return followerById(h?.follower?.id)||null;}
export function followerLoad(h,id){return Object.values(followerRecord(h,id)?.inventory||{}).reduce((a,b)=>a+b,0);}
export function canRecruit(h,c,now){return !!c&&!!h&&!activeFollower(h)&&!h.interior&&!h.journey&&!h.justice?.sentence&&currentLocation(h)?.id===c.home&&distance(worldPosition(h,now),city(c.home))<=.45;}
export function followerPosition(h,now){
 const c=activeFollower(h);if(!c||h.justice?.sentence)return null;
 if(h.follower.mode==="wait"){const w=h.follower.wait;return w&&w.position?{building:w.building||null,position:point(w.position)}:null;}
 const room=interiorRoom(h);
 if(room){const p=interiorPosition(h,now),offsets=[[5,5],[-5,5],[5,-5],[-5,-5],[0,6],[0,-6]];const q=offsets.map(([x,y])=>({x:p.x+x,y:p.y+y})).find(x=>validInteriorPoint(room,x))||p;return {building:room.id,position:point(q)};}
 const p=worldPosition(h,now),q={x:p.x+.12,y:p.y+.12};return {building:null,position:validPoint(q)?q:point(p)};
}
export function followerNear(h,now){
 if(!activeFollower(h)||h.journey||interiorMoving(h,now)||h.justice?.sentence||h.combat?.status==="active")return false;
 const p=followerPosition(h,now);if(!p||(h.interior?.building||null)!==p.building)return false;
 return h.interior?interiorDistance(interiorPosition(h,now),p.position)<=18:distance(worldPosition(h,now),p.position)<=.45;
}
export function followerQuestReady(h,c,now){
 if(!c||!followerNear(h,now)||h.follower?.id!==c.id||h.follower.mode!=="follow"||followerRecord(h,c.id)?.quest!=="active")return false;
 const q=c.quest;
 if(q.kind==="visit")return !h.interior&&currentLocation(h)?.id===q.target;
 if(q.kind==="book")return readingProgress(h,q.target)>=q.count;
 if(q.kind==="supply")return availableCount(h,q.target)>=q.count;
 if(q.kind==="dungeon"){const r=dungeonRoomById(h.interior?.building);return r?.dungeon===q.target&&r.floor===0&&dungeonProgress(h,r).solved;}
 return false;
}
export function followerQuestTarget(c){const q=c.quest;return q.kind==="visit"?location(q.target)?.name:q.kind==="book"?loreById(q.target)?.title:q.kind==="dungeon"?dungeonById(q.target)?.name:goods.find(g=>g.id===q.target)?.name;}
export function publicFollower(h){const c=activeFollower(h);return c&&h.follower.mode==="follow"&&!h.justice?.sentence?{id:c.id,mode:"follow"}:null;}
