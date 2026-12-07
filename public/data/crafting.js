// Virtual inventory recipes only. No real-world manufacturing or chemical procedures.
import {expandedRecipeRows,advancedEnchantments} from "./advanced-crafting.js";
export const stations=Object.freeze([
 {id:"forge",name:"Кузница",symbol:"♢",skill:"smithing",description:"Изготовление предметов из игровых ресурсов."},
 {id:"workbench",name:"Верстак",symbol:"▥",skill:"smithing",description:"Улучшение защиты экипировки."},
 {id:"grindstone",name:"Точильный камень",symbol:"◉",skill:"smithing",description:"Улучшение характеристик снаряжения для учебных испытаний."},
 {id:"alchemy",name:"Алхимическая лаборатория",symbol:"♧",skill:"alchemy",description:"Создание фантастических зелий из игровых ингредиентов."},
 {id:"enchanting",name:"Пентаграмма душ",symbol:"✧",skill:"enchanting",description:"Наложение магических эффектов с помощью игровых камней душ."}
].map(Object.freeze));
export const stationById=id=>stations.find(s=>s.id===id);
const originalRecipeRows=[
 ["forge","leatherHelmet",15,{hide:2,linen:1}],["forge","leatherShield",20,{hide:3,leatherStrips:1}],
 ["forge","ironBoots",15,{ingot:2,leatherStrips:1}],["forge","ironBracers",15,{ingot:1,leatherStrips:1}],
 ["forge","steelArmor",30,{steelIngot:4,leatherStrips:2}],["forge","steelHelmet",25,{steelIngot:2,leatherStrips:1}],
 ["forge","dwarvenArmor",40,{dwarvenIngot:4,leatherStrips:2}],["forge","elvenArmor",40,{moonstone:4,leatherStrips:2}],
 ["forge","silverRing",15,{silverIngot:1}],["forge","goldRing",20,{goldIngot:1}],
 ["forge","rubyRing",30,{goldIngot:1,ruby:1}],["forge","sapphireRing",35,{silverIngot:1,sapphire:1}],
 ["alchemy","healthMinor",15,{blueFlower:1,herb:1}],["alchemy","magickaMinor",15,{purpleFlower:1,moraTapinella:1}],
 ["alchemy","staminaMinor",15,{redFlower:1,tundraCotton:1}],["alchemy","healthGreater",35,{blueFlower:2,swampPod:1}],
 ["alchemy","magickaGreater",35,{purpleFlower:2,scalyPholiota:1}],["alchemy","staminaGreater",35,{redFlower:2,dragonsTongue:1}],
 ["forge","amethystRing",20,{silverIngot:1,amethyst:1}],["forge","garnetRing",20,{silverIngot:1,garnet:1}],["forge","diamondRing",50,{goldIngot:1,diamond:1}],["forge","silverNecklace",15,{silverIngot:2}],["forge","goldNecklace",20,{goldIngot:2}],["forge","rubyNecklace",35,{goldIngot:1,ruby:1}],["forge","sapphireNecklace",40,{silverIngot:1,sapphire:1}],["forge","emeraldNecklace",45,{goldIngot:1,emerald:1}],
 ["alchemy","vigorMinor",20,{blueFlower:1,tundraCotton:1}],["alchemy","vigorGreater",45,{swampPod:2,redFlower:2}],["alchemy","focusMinor",20,{purpleFlower:1,thistle:1}],["alchemy","focusGreater",45,{glowMushroom:2,scalyPholiota:2}],["alchemy","renewalMinor",20,{blueFlower:1,purpleFlower:1}],["alchemy","renewalGreater",45,{nirnroot:1,glowMushroom:2}],["alchemy","harmonyPotion",35,{nirnroot:1,snowberryBlossom:2}],["alchemy","harmonyGreater",60,{crimsonNirnroot:1,nirnroot:2,glowMushroom:2}]
];
const existing=new Set(originalRecipeRows.map(r=>r[1]));
const rows=[...originalRecipeRows,...expandedRecipeRows.filter(r=>!existing.has(r[1]))];
export const recipes=Object.freeze(rows.map(([station,item,required,requires,output=1])=>Object.freeze({id:item,station,item,required,requires:Object.freeze(requires),output})));
export const enchantments=Object.freeze([
 {id:"clarity",name:"Ясность",stat:"magicka",bonus:.10,required:15,gem:"pettySoulGem"},
 {id:"resolve",name:"Стойкость",stat:"stamina",bonus:.10,required:30,gem:"commonSoulGem"},
 {id:"renewal",name:"Обновление",stat:"health",bonus:.10,required:45,gem:"grandSoulGem"},
 ...advancedEnchantments
].map(Object.freeze));
export const enchantmentById=id=>enchantments.find(e=>e.id===id);
export const upgradeNames=["Обычное","Хорошее","Отличное","Безупречное"];
export function gearState(h,id){
 const g=h?.gearCraft?.[id];
 if(!h?.inventory?.[id]||!g)return {rank:0,enchantment:null};
 return {rank:Number.isInteger(g.rank)?Math.max(0,Math.min(3,g.rank)):0,enchantment:enchantmentById(g.enchantment)?.id||null};
}
export function reservedGear(h,id){const g=gearState(h,id);return g.rank||g.enchantment?1:0;}
export function enhancedValue(h,id,base){return Math.round(base*(1+gearState(h,id).rank*.12));}
export function enchantedRecovery(h,stat){return Math.min(.3,Object.values(h?.equipped||{}).reduce((n,id)=>{const e=enchantmentById(gearState(h,id).enchantment);return n+(e?.stat===stat?e.bonus:0);},0));}
