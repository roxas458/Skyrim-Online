import {dungeonRooms} from "./dungeons.js";
import {buildings} from "../interiors.js";
import {siteEnemyOverrides,quietSites} from "./location-encounters.js";
import {localProfile} from "../location-development.js";
import {site} from "../locations.js";
// Fantasy encounter tables for existing schematic rooms. Safe homes and settlements are excluded.
export const roomPopulationProfiles=Object.freeze([...dungeonRooms,...buildings.filter(b=>b.kind==="site-room"&&(["ruin","cave","tower","fort"].includes(b.theme)||!!siteEnemyOverrides[b.place])&&site(b.place)?.origin!=="fan"&&!localProfile(b.place)?.roles&&!quietSites.has(b.place))].map(room=>{
 const p=site(room.place),dwemer=["avanch nzel".replaceAll(" ",""),"mzulft","bthardamz","nchuandzel","mzinchaleft","alftand","kagrenzel","raldbthar","irkngthand","arkngthamz","great-lift-at-alftand","great-lift-at-mzinchaleft","great-lift-at-raldbthar","tower-of-mzark"].includes(room.place);
 let types=dwemer||room.theme==="dwemer"?["dwemer","falmer"]:room.theme==="nord"||room.theme==="ruin"?["draugr","spider"]:room.theme==="fort"||room.theme==="tower"?["bandit","outlaw","mage"]:["spider","troll","wolf"];
 if(siteEnemyOverrides[room.place])types=siteEnemyOverrides[room.place];
 else if(["brokenfang","movarth","haemars","dimhollow-crypt","castle-volkihar","pinemoon-cave"].includes(room.place))types=["vampire"];
 else if(room.place==="fort-greenwall")types=["bandit","outlaw","mage"];
 else if(["bloatedmans","shadowgreen"].includes(room.place))types=["spriggan","wolf"];
 else if(["sightlesspit","shimmermist"].includes(room.place))types=["falmer","spider"];
 else if(["glenmoril","wolfskull"].includes(room.place))types=["necromancer","mage"];
 else if(room.theme==="cave"&&["winterhold","dawnstar"].includes(p.hold))types=["frosttroll","spider"];
 return Object.freeze({room:room.id,site:room.place,types:Object.freeze(types),count:room.kind==="dungeon"?room.floor+1:2});
}));
export const roomPopulationProfile=id=>roomPopulationProfiles.find(p=>p.room===id)||null;
