import {ATLAS_REVISION,legacyCoordinates} from "../../public/data/atlas-coordinates.js";
import {location,pointOf,validPoint,distance,worldPosition} from "../../public/world.js";
import {buildingById} from "../../public/interiors.js";
import {planRoadTrip,roadJunctions} from "../../public/roads.js";
import {recordLeg} from "./statistics.js";
const oldJunctions=[["westcross",27,53],["marshcross",37,35],["tundracross",51,49],["northcross",57,34],["eastcross",70,47],["riftcross",81,73],["southcross",43,72],["rivercross",59,57]];
const oldAnchors=[...legacyCoordinates,...oldJunctions].map(([id,x,y])=>({id,x,y}));
function translate(p){
 if(!validPoint(p))return p;
 let best=null,range=.75;
 for(const a of oldAnchors){const d=distance(a,p);if(d<=range&&(!best||d<range)){best=a;range=d;}}
 if(!best)return pointOf(p);
 const next=location(best.id)||roadJunctions.find(j=>j.id===best.id);
 const shifted=next&&{x:next.x+p.x-best.x,y:next.y+p.y-best.y};
 return validPoint(shifted)?shifted:pointOf(p);
}
// A one-time revision of map coordinates, not a reset of player state.
export function migrateAtlas(h,now){
 if(!h||Number(h.atlasRevision||0)>=ATLAS_REVISION)return false;
 const j=h.journey,room=h.interior&&buildingById(h.interior.building);
 if(room&&!j)h.position=pointOf(room.door);
 else if(j){
  const oldTarget=validPoint(j.target)?j.target:j.path?.at(-1)||location(j.to);
  const target=!j.exact&&location(j.to)?pointOf(location(j.to)):translate(oldTarget);
  const oldPosition=worldPosition(h,Math.min(now,j.end));
  const position=translate(oldPosition);
  if(validPoint(target)&&validPoint(position)){
   recordLeg(h,oldPosition,Math.min(now,j.end));
   const finished=j.end<=now,from=finished?target:position,planned=!finished&&["road","carriage"].includes(j.mode)?planRoadTrip(from,target):null;
   h.position=pointOf(from);
   h.journey={...j,from:pointOf(from),target:pointOf(target),start:finished?now-1:now,end:finished?now:j.end,path:planned?.points,roadNodes:planned?.ids};
  }
 }else if(validPoint(h.position))h.position=translate(h.position);
 else if(location(h.place))h.position=pointOf(location(h.place));
 h.atlasRevision=ATLAS_REVISION;return true;
}
