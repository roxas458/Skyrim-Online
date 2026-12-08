// Stable server entry point. Domain systems return the hero if handled, null otherwise.
import {basePosition,nearbyCity,nearbySite,level} from "../public/world.js";
import {advanceHeroClock} from "./game/hero-clock.js";
import {migrateAtlas} from "./game/atlas-migration.js";
import {GameError,check} from "./game/core.js";
import {arrive,travelAction} from "./game/travel.js";
import {settleJustice,justiceAction} from "./game/justice.js";
import {housingAction} from "./game/housing.js";
import {followerAction} from "./game/followers.js";
import {publicFollower} from "../public/followers.js";
import {booksAction} from "./game/books.js";
import {dungeonAction} from "./game/dungeons.js";
import {publicDungeon} from "../public/dungeons.js";
import {craftingAction} from "./game/crafting.js";
import {personalAction} from "./game/personal.js";
import {publicMagic} from "../public/spells.js";
import {magicAction} from "./game/spells.js";
import {explorationAction} from "./game/exploration.js";
import {servicesAction} from "./game/services.js";
import {storyAction} from "./game/story-quests.js";
import {questsAction} from "./game/quests.js";
import {courtAction} from "./game/court.js";
import {localTradeAction} from "./game/local-market.js";
import {commerceAction} from "./game/commerce.js";
import {guildAction} from "./game/guilds.js";
import {guilds,guildRecord} from "../public/data/guilds.js";
import {factionsAction} from "./game/factions.js";
import {npcAction} from "./game/npcs.js";
import {roadEncounterAction} from "./game/road-encounters.js";
import {eventAction} from "./game/events.js";
import {developmentAction} from "./game/development.js";
import {survivalAction} from "./game/survival.js";
import {wildlifeAction} from "./game/wildlife.js";
import {dragonAction} from "./game/dragons.js";
import {combatAction} from "./game/combat.js";
import {combatStatus} from "../public/combat.js";
import {interiorAction,settleInterior} from "./game/interiors.js";
import {interiorAccess,interiorMoving} from "../public/interiors.js";
export {GameError,check} from "./game/core.js";
export {createHero} from "./game/hero.js";
export {arrive} from "./game/travel.js";
const cityActions=[servicesAction,questsAction,courtAction,commerceAction,factionsAction];
export function act(h,action,now,context={}){
 const wasActive=h.combat?.status==="active";
 const clock=advanceHeroClock(h,now,{skipCombat:context.skipCombat===true});
 if(wasActive&&clock.combatTick&&h.combat.status!=="active"&&action.type.startsWith("combat-")&&!["combat-start","combat-enemy-start"].includes(action.type))return h;
 if(combatAction(h,action,now))return h;
 if(h.combat?.status==="active"&&["spell-cast","spell-equip"].includes(action.type)&&magicAction(h,action,now))return h;
 check(h.combat?.status!=="active","Заверши или покинь учебное испытание.",409);
 if(justiceAction(h,action,now))return h;
 if(followerAction(h,action,now))return h;
 if(dungeonAction(h,action,now))return h;
 if(housingAction(h,action,now))return h;
 if(guildAction(h,action,now))return h;
 if(booksAction(h,action,now))return h;
 if(wildlifeAction(h,action,now))return h;
 if(dragonAction(h,action,now))return h;
 if(craftingAction(h,action,now))return h;
 if(interiorAction(h,action,now))return h;
 check(interiorAccess(h,action.type,action,now),"Подойди к нужному предмету или выйди на улицу.",409);
 if(localTradeAction(h,action,now))return h;
 if(h.interior&&action.type.startsWith("npc-"))check(!interiorMoving(h,now),"Сначала остановись.",409);
 if(survivalAction(h,action,now)||magicAction(h,action,now)||personalAction(h,action,now)||travelAction(h,action,now))return h;
 check(!h.journey,"Дождись окончания путешествия.",409);
 if(storyAction(h,action,now)||roadEncounterAction(h,action,now)||developmentAction(h,action,now,context)||eventAction(h,action,now)||npcAction(h,action,now)||explorationAction(h,action,now))return h;
 const c=nearbyCity(basePosition(h));
 check(c,"Для этого действия нужно прибыть в город.",409);
 for(const handler of cityActions)if(handler(h,action,now,c,context))return h;
 throw new GameError("Неизвестное действие.");
}
export function publicHero(h, now) {
  migrateAtlas(h,now);
  arrive(h, now);
  settleInterior(h,now);
  return {
    name: h.name,
    place: h.place,
    position: basePosition(h),
    atCity: !h.journey && !!nearbyCity(basePosition(h)),
    site: !h.journey ? nearbySite(basePosition(h))?.id||null : null,
    race: h.race,
    level: level(h.xp),
    journey: h.journey,
    interior:h.interior||null,
    combat:combatStatus(h,now),
    magicVisual:publicMagic(h,now),
    dungeon:publicDungeon(h),
    follower:publicFollower(h),
    guilds:guilds.filter(g=>guildRecord(h,g.id)).map(g=>({id:g.id,rank:guildRecord(h,g.id).completed})),
  };
}
