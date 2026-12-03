import {loreById} from "./data/lore-texts.js";
import {spellForTome,magicState} from "./spells.js";
import {goods} from "./world.js";
import {extraWeights} from "./catalog.js";
import {equipment,consumables,availableCount} from "./settlements.js";
export const inventoryCategories=[
 ["favorites","Избранное"],["all","Всё"],["weapons","Оружие"],["equipment","Одежда"],["potions","Зелья"],["scrolls","Свитки"],["food","Пища"],["ingredients","Ингредиенты"],["books","Книги"],["keys","Ключи"],["misc","Разное"]
];
export const itemWeights={herb:0.1,iron:1,hide:2,bread:0.2,cheese:0.5,apple:0.5,salt:0.2,lavender:0.1,linen:0.5,ingot:1,cloth:1,supply:2,book:1,leatherArmor:6,ironArmor:30,leatherBoots:2,ironHelmet:5,leatherBracers:2,amulet:0.5,stew:0.5,healingPotion:0.5,magickaPotion:0.5,staminaPotion:0.5,...extraWeights};
export const itemWeight=id=>itemWeights[id]??1;
export const totalWeight=hero=>Math.round(goods.reduce((sum,g)=>sum+itemWeight(g.id)*(hero.inventory?.[g.id]||0),0)*10)/10;
export const itemCategory=g=>g.id==="book"?"books":g.category==="materials"||g.id==="supply"?"misc":g.category;
export function inventoryItems(hero,category){
 const favorites=hero.favorites||[];
 return goods.filter(g=>(hero.inventory?.[g.id]||0)>0&&(category==="all"||category==="favorites"&&favorites.includes(g.id)||itemCategory(g)===category)).sort((a,b)=>a.name.localeCompare(b.name,"ru"));
}
export function inventoryAction(hero,id){
 const eq=equipment[id];
 if(eq)return hero.equipped?.[eq.slot]===id?["Снять","unequip"]:["Надеть","equip"];
 if(consumables[id])return ["Использовать","consume"];
 if(loreById(id))return ["Читать","readbook"];
 const s=spellForTome(id);if(s&&!magicState(hero).known.includes(s.id))return ["Прочитать","readtome"];
 return null;
}
export const canDiscard=(hero,id)=>availableCount(hero,id)>0;
