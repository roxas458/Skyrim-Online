import {GAME_VERSION,GAME_STAGE} from "./title.js";
import {cities,races,goods} from "./world.js";
import {sites} from "./locations.js";
import {npcs} from "./npcs.js";
import {settlementIds} from "./development.js";
import {dungeons} from "./dungeons.js";
import {loreBooks,loreNotes} from "./books.js";
import {storyQuests} from "./story-quests.js";
import {equipmentTypes} from "./enemy-equipment.js";
import {PARTY_LIMIT,FRIEND_LIMIT} from "./coop.js";
export const releaseManifest=Object.freeze({
 version:GAME_VERSION,stage:GAME_STAGE,
 counts:Object.freeze({capitals:cities.length,sites:sites.length,settlements:settlementIds.length,npcs:npcs.length,races:races.length,items:goods.length,dungeons:dungeons.length,floors:dungeons.reduce((n,d)=>n+d.floors.length,0),books:loreBooks.length,notes:loreNotes.length,storyQuests:storyQuests.length,enemyTypes:equipmentTypes.length,partyLimit:PARTY_LIMIT,friendLimit:FRIEND_LIMIT})
});
