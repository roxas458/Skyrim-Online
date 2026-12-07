// Fictional inventory conversions and balance rules, not manufacturing instructions.
import {weapons} from "./items/weapons.js";
import {equipment} from "./items/equipment.js";
import {expansionGoods} from "./items/expansion.js";
import {materials} from "./items/materials.js";
const resources=new Map([["ingot",26],["hide",14],["linen",9],...materials.map(g=>[g.id,g.base]),...expansionGoods.filter(g=>g.category==="materials").map(g=>[g.id,g.base])]);
const families=[
 ["dragonplate","dragonBone",90],["dragonscale","dragonScale",90],["dragon","dragonBone",90],
 ["daedric","ebonyIngot",90],["ebony","ebonyIngot",75],["glass","malachite",65],
 ["orcish","orichalcum",50],["dwarven","dwarvenIngot",40],["elven","moonstone",40],
 ["nordic","quicksilverIngot",55],["steelPlate","steelIngot",50],["steel","steelIngot",25],
 ["iron","ingot",15],["hide","hide",15],["leather","hide",20],["fur","hide",15],
 ["scaled","hide",40],["imperial","steelIngot",30],["stormcloak","steelIngot",30],
 ["guard","steelIngot",30],["silver","silverIngot",30]
];
export function materialFamily(id){return families.find(([prefix])=>id.startsWith(prefix))||null;}
const virtualEquipment=[...weapons,...equipment,...expansionGoods].filter(g=>g.equip&&(g.equip.damage>0||g.equip.armor>0));
export const expandedRecipeRows=Object.freeze([
 ...virtualEquipment.flatMap(g=>{
  const family=materialFamily(g.id);if(!family)return [];
  const [,resource,skill]=family;
  // Costs are game-balance tokens, based on the item's price rather than physical dimensions.
  const quantity=Math.max(1,Math.ceil(g.base*.88/resources.get(resource)));
  return [["forge",g.id,skill,{[resource]:quantity}]];
 }),
 ["forge","leatherArmor",20,{hide:8}],["forge","leatherBoots",15,{hide:3}],["forge","leatherBracers",15,{hide:2}],
 ["forge","ironArmor",20,{ingot:7}],["forge","ironHelmet",15,{ingot:3}],
 ["forge","emeraldRing",45,{goldIngot:2,emerald:1}],
 ["forge","cloth",15,{linen:5,hide:1}],
 ["forge","travelBlanket",15,{linen:3}],["forge","linenRoll",15,{linen:2}],["forge","silverGoblet",20,{silverIngot:1}],
 ["forge","ingot",15,{iron:3}],["forge","steelIngot",25,{ingot:2}],["forge","dwarvenIngot",35,{dwemerScrap:3}],
 ["forge","refinedMoonstone",40,{moonstone:2}],["forge","leatherStrips",15,{hide:1},3],
 ["forge","hide",15,{wolfPelt:1}],["forge","flawlessRuby",55,{ruby:3}],["forge","flawlessSapphire",60,{sapphire:3}],
 ["alchemy","healingPotion",20,{herb:3,blueFlower:2}],["alchemy","magickaPotion",20,{purpleFlower:3,tundraCotton:2}],["alchemy","staminaPotion",20,{redFlower:3,tundraCotton:2}],
 ...["health","magicka","stamina"].flatMap((stat,i)=>{
  const flower=["blueFlower","purpleFlower","redFlower"][i];
  return [[ "alchemy",stat+"Major",50,{[flower]:6,nirnroot:3,glowMushroom:2} ],
          [ "alchemy",stat+"Extreme",70,{[flower]:8,nirnroot:6,fairyMote:4} ],
          [ "alchemy",stat+"Ultimate",90,{[flower]:10,crimsonNirnroot:6,fairyMote:5} ]];
 })
]);
export const advancedEnchantments=Object.freeze([
 {id:"clarityGreater",name:"Великая ясность",stat:"magicka",bonus:.15,required:55,gem:"greaterSoulGem"},
 {id:"resolveGreater",name:"Великая стойкость",stat:"stamina",bonus:.15,required:65,gem:"greaterSoulGem"},
 {id:"renewalGreater",name:"Великое обновление",stat:"health",bonus:.15,required:75,gem:"grandSoulGem"}
].map(Object.freeze));
