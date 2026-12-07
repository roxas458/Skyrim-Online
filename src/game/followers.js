import {followerById,activeFollower,followerRecord,followerLoad,canRecruit,followerNear,followerPosition,followerQuestReady} from "../../public/followers.js";
import {availableCount} from "../../public/settlements.js";
import {goods} from "../../public/world.js";
import {worldDay} from "../../public/npcs.js";
import {check,log} from "./core.js";
export function followerAction(h,a,now){
 if(!a.type.startsWith("follower-"))return null;
 const t=a.type;
 if(t==="follower-recruit"){
  const c=followerById(a.id);check(c&&canRecruit(h,c,now),"Встреться со спутником в его родном городе. Допускается один спутник.",409);
  h.followerRecords||={};h.followerRecords[c.id]=followerRecord(h,c.id)||{trust:0,inventory:{},quest:"active",lastTalkDay:null};
  h.follower={id:c.id,mode:"follow",wait:null};log(h,now,"Присоединился спутник: "+c.name);return h;
 }
 const c=activeFollower(h);check(c&&a.id===c.id,"Этот спутник не в твоей группе.",409);
 const r=followerRecord(h,c.id);check(r,"Спутник недоступен.",409);
 if(t==="follower-dismiss"){h.follower=null;log(h,now,"Спутник вернулся домой: "+c.name);return h;}
 check(followerNear(h,now),"Остановись рядом со спутником.",409);
 switch(t){
 case "follower-wait":check(h.follower.mode==="follow","Спутник уже ждёт.",409);h.follower={id:c.id,mode:"wait",wait:followerPosition(h,now)};break;
 case "follower-follow":check(h.follower.mode==="wait","Спутник уже следует за тобой.",409);h.follower={id:c.id,mode:"follow",wait:null};break;
 case "follower-talk":{const day=worldDay(now);check(r.lastTalkDay!==day,"Сегодня вы уже беседовали.",409);r.lastTalkDay=day;r.trust=Math.min(20,r.trust+1);break;}
 case "follower-give":
 case "follower-take":{
  check(typeof a.item==="string"&&goods.some(g=>g.id===a.item)&&Number.isSafeInteger(a.quantity)&&a.quantity>=1&&a.quantity<=20,"Выбери предмет и количество от 1 до 20.",409);
  if(t==="follower-give"){check(availableCount(h,a.item)>=a.quantity&&followerLoad(h,c.id)+a.quantity<=c.capacity,"Предмет защищён, отсутствует или сумка заполнена.",409);h.inventory[a.item]-=a.quantity;r.inventory[a.item]=(r.inventory[a.item]||0)+a.quantity;}
  else{check((r.inventory[a.item]||0)>=a.quantity,"У спутника нет столько предметов.",409);r.inventory[a.item]-=a.quantity;h.inventory[a.item]=(h.inventory[a.item]||0)+a.quantity;}break;
 }
 case "follower-quest":{check(followerQuestReady(h,c,now),"Выполни цель вместе со спутником.",409);const q=c.quest;if(q.kind==="supply")h.inventory[q.target]-=q.count;r.quest="done";r.trust=Math.min(20,r.trust+5);h.gold+=q.gold;h.xp+=q.xp;log(h,now,"Поручение спутника завершено: "+q.title);break;}
 default:check(false,"Неизвестная команда спутнику.",409);
 }
 h.followerRecords[c.id]=r;return h;
}
