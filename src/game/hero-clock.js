import {advanceCombatClock} from "./combat.js";
import {vitalsAt,createSkills,initialVitals} from "../../public/character.js";
import {survivalEnabled,survivalAt} from "../../public/survival.js";
import {arrive} from "./travel.js";
import {settleInterior} from "./interiors.js";
import {settleJustice} from "./justice.js";
import {migrateAtlas} from "./atlas-migration.js";
// Compute timed effects against the original journey, then settle completed movement.
export function advanceHeroClock(h,now,{persistVitals=true,skipCombat=false}={}){
 migrateAtlas(h,now);
 h.skills={...createSkills(h.race),...h.skills};
 h.vitals||=initialVitals(h.race,now);
 const vitals=vitalsAt(h,now),survival=survivalEnabled(h)?survivalAt(h,now):null;
 const arrived=arrive(h,now),interiorArrived=settleInterior(h,now),justiceTick=settleJustice(h,now);
 const priorVitals=h.vitals;
 h.vitals=vitals;
 const combatTick=!skipCombat&&advanceCombatClock(h,now);
 if(!persistVitals&&!combatTick)h.vitals=priorVitals;
 const commit=()=>{h.vitals=vitals;if(survival)h.survival=survival;};
 if(persistVitals)commit();
 return {arrived,interiorArrived,justiceTick,combatTick,survival,commit};
}
