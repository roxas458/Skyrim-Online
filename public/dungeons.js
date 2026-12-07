import {dungeons,dungeonById,dungeonRoomById,dungeonProgress,dungeonSummary,runeNames,runeSymbols} from "./data/dungeons.js";
import {nearbySite,basePosition} from "./world.js";
export {dungeons,dungeonById,dungeonRoomById,dungeonProgress,dungeonSummary,runeNames,runeSymbols};
export function canEnterDungeon(h,id){return !!h&&!h.journey&&!h.interior&&!!dungeonById(id)&&nearbySite(basePosition(h))?.id===id;}
export function publicDungeon(h){const r=dungeonRoomById(h?.interior?.building);if(!r)return null;const p=dungeonProgress(h,r);return {id:r.dungeon,floor:r.floor,solved:p.solved,claimed:p.claimed};}
