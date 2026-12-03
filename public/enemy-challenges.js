import {enemyTypes,ENEMY_CYCLE} from "./data/enemies.js";
import {distance,worldPosition} from "./world.js";
export function enemyChallengeProfile(member){
 const e=enemyTypes[member?.type];if(!e||!Number.isInteger(member.level)||member.level<e.min||member.level>e.max)return null;
 return {name:member.name,points:45+member.level*4,pressure:5+Math.floor(member.level/4),guard:Math.floor(member.level/2),xp:8+Math.floor(member.level/2)};
}
export function enemyChallengeDone(h,id,epoch){return h?.enemyChallenges?.epoch===epoch&&h.enemyChallenges.completed?.includes(id);}
export function canStartEnemyChallenge(h,member,epoch,now){
 return !!h&&!!member&&!h.journey&&!h.interior&&!h.justice?.sentence&&h.combat?.status!=="active"&&epoch===Math.floor(now/ENEMY_CYCLE)&&!enemyChallengeDone(h,member.id,epoch)&&distance(worldPosition(h,now),member.position)<=.6;
}
export function activeChallengeProfile(s){return s?.kind==="enemy"?enemyChallengeProfile(s.enemy):null;}
