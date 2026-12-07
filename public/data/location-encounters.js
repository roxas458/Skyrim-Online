// Original game encounter ecology, with hand-selected lore-inspired occupancies.
import {giantSites,regionalEcology} from "./location-ecology.js";
const groups=[
 [["serpents-bluff-redoubt","druadach-redoubt","red-eagle-redoubt","brucas-leap-redoubt","broken-tower-redoubt","lostvalley","hagrock","deepwood","karthspire","sundered-towers","bleakwind-bluff"],["forsworn"]],
 [["white-river-watch","lost-knife-hideout","uttering-hills-cave","knifepoint-ridge","embershard","haltedstream","faldars-tooth","mistwatch","valtheim","robbersgorge","silentmoons","nilheim"],["bandit","outlaw"]],
 [["dimhollow-crypt","castle-volkihar","pinemoon-cave","brokenfang","movarth","haemars","moldering-ruins"],["vampire"]],
 [["raldbthar","irkngthand","arkngthamz","great-lift-at-alftand","great-lift-at-mzinchaleft","great-lift-at-raldbthar","tower-of-mzark","ruins-of-rkund"],["dwemer","falmer"]],
 [["tolvalds-cave","stillborn-cave","gloomreach","darkwater-pass","darkfall-cave","lost-echo-cave"],["falmer","spider"]],
 [["sunderstone-gorge","boulderfall-cave","morvunskar","fellglow-keep","darklight-tower","hags-end","witchmist-grove","orphanrock"],["mage","necromancer"]],
 [["forsaken-cave","halldirs-cairn","hillgrunds-tomb","dead-mens-respite","lost-valkygg","skytemple-ruins","soljunds-sinkhole"],["draugr","skeleton"]],
 [["pinepeak-cavern","honeystrand-cave"],["bear"]],
 [["bleakcoast-cave","bonechill-passage"],["frosttroll","icewraith"]]
];
export const siteEnemyOverrides=Object.freeze(Object.fromEntries(groups.flatMap(([ids,types])=>ids.map(id=>[id,Object.freeze(types)]))));
export const quietSites=new Set(["highhrothgar","throat","azurashrine","stendarrs-beacon","refugees-rest","northwatch","whitewatch","skyhaven","thalmart","dayspring-canyon","last-vigil","goldenhills-plantation"]);
export function preferredEnemies(p){
 if(quietSites.has(p.id))return null;
 if(giantSites.has(p.id))return ["giant"];
 if(siteEnemyOverrides[p.id])return siteEnemyOverrides[p.id];
 const b=regionalEcology[p.hold]||regionalEcology.whiterun;
 if(p.type==="pass")return b.predators;
 if(p.type==="grove")return ["spriggan",...b.predators];
 if(p.type==="landmark"&&!p.origin?.includes("fan"))return null;
 return undefined;
}
