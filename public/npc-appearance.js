import {normalizeAppearance,randomAppearance} from "./appearance.js";
// Stable fictional portraits for the new original residents; legacy characters retain their seals.
export function residentAppearance(npc){
 let seed=2166136261;
 for(const c of npc.id)seed=Math.imul(seed^c.charCodeAt(0),16777619)>>>0;
 const next=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;};
 const fallback=Math.floor(next()*10),race=Number.isInteger(npc.race)&&npc.race>=0&&npc.race<10?npc.race:fallback;
 const appearance=normalizeAppearance({...randomAppearance(race,next),sex:npc.sex??0,outfit:npc.warSide==="legion"?4:npc.warSide==="stormcloaks"?1:["scribe","herbalist"].includes(npc.role)?2:npc.role==="farmer"?0:1},race);
 return {race,appearance};
}
