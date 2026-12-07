import {cities,city,currentLocation,basePosition,nearbyCity} from "./world.js";
import {interiorRoom,objectsFor,objectNear,interiorMoving} from "./interiors.js";
import {npcById} from "./npcs.js";
import {npcMotion} from "./npc-movement.js";
import {interactionState} from "./proximity.js";
import {lawFor,holdLaws,justiceRecord,loanFor,ARCHIVE_LOAN_MS,sentenceForFine,jailId} from "./data/justice.js";
export {lawFor,holdLaws,justiceRecord,loanFor,ARCHIVE_LOAN_MS,sentenceForFine,jailId};
export function localHold(h){if(!h||h.journey)return null;const p=currentLocation(h);return lawFor(p?.id)?.id||lawFor(p?.hold)?.id||null;}
export function archiveHold(h,now){const b=interiorRoom(h);return b?.kind==="court"&&objectsFor(b).some(o=>o.action==="bookshelf"&&objectNear(h,o,now))?b.place:null;}
export function justiceAuthority(h,now,npcId=null){
 if(!h||h.journey||h.justice?.sentence)return null;
 const b=interiorRoom(h);
 if(!npcId)return b?.kind==="court"&&objectsFor(b).some(o=>o.id==="desk"&&objectNear(h,o,now))?b.place:null;
 const npc=npcById(npcId),m=npc&&npcMotion(npc,now);
 return npc?.role==="guard"&&lawFor(m?.place)&&interactionState(h,npc,now,m).canTalk?m.place:null;
}
