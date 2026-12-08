import {city, races, pointOf} from "../../public/world.js";
import {ATLAS_REVISION} from "../../public/data/atlas-coordinates.js";

import {createSkills, initialVitals} from "../../public/character.js";
import {check} from "./core.js";
import {normalizeAppearance} from "../../public/appearance.js";
import {statisticsFor} from "../../public/player-statistics.js";
import {magicState} from "../../public/spells.js";
export function createHero(name, race, appearance) {
  check(
    typeof name === "string" &&
      /^[\p{L}][\p{L}\p{N} -]{1,23}$/u.test(name.trim()),
    "Имя должно содержать от 2 до 24 букв, цифр, пробелов или дефисов.",
  );
  check(Number.isInteger(race) && races[race], "Выбери народ героя.");
  return {
    name: name.trim(),
    race,
    appearance:normalizeAppearance(appearance,race),
    atlasRevision: ATLAS_REVISION,
    place: "whiterun",
    position: pointOf(city("whiterun")),
    journey: null,
    interior:null,
    combat:null,combatPractice:{},combatWins:0,enemyChallenges:{epoch:null,completed:[]},enemyChallengeWins:0,
    wildlifeJournal:{},magicActive:{},perks:[],gearCraft:{},dungeonProgress:{},completedDungeons:[],readBooks:{},shelfCopies:[],justice:{holds:{},loans:{},sentence:null},
    gold: 25,
    xp: 0,
    inventory: {},
    quest: null,
    completed: [],
    visited: ["whiterun"],
    faction: null,
    guildMemberships:{},civilWar:{day:null,total:0,service:0,done:[],archives:[]},coopRewards:[],roadEncounterLog:{},storyProgress:{},follower:null,followerRecords:{},localRecords:{},
    gathered: 0,
    talked: [],
    history: [],
    localContracts: {},
    thanes: [],
    crafted: 0,
    skills: createSkills(race),
    vitals: initialVitals(race),
    equipped:{}, properties:{}, training:{}, attributePointsUsed:0,
    discovered:[], surveyed:[], siteWork:{}, guardian:null, guardianProgress:0,
    favorites:[], npcMemory:{}, spells:magicState(null), statistics:statisticsFor(null), eventArchive:[],
  };
}
