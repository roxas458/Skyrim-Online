import {reservedLoan} from "./data/justice.js";
import {reservedGear,enhancedValue} from "./data/crafting.js";
import {perkBonus} from "./data/perks.js";
import {goods,level} from "./world.js";
import {extraEquipment,extraConsumables} from "./catalog.js";
import {merchants} from "./lore.js";
import {skillValue,skillName,allSkills} from "./character.js";
export const inns={
 whiterun:["Гарцующая кобыла","Хульда"],solitude:["Смеющаяся крыса","Корпул Виний"],
 markarth:["Серебряная кровь","Клеппр и Фрабби"],morthal:["Верески","Йонна"],
 dawnstar:["Пик ветров","Торинг"],winterhold:["Замёрзший очаг","Дагур"],
 windhelm:["Очаг и свеча","Эльда Ранний Рассвет"],riften:["Пчела и жало","Кирава"],
 falkreath:["Мёртвецкий мёд","Валга Виниция"]
};
export const homes={
 whiterun:{name:"Дом тёплых ветров",price:5000},solitude:{name:"Высокий шпиль",price:25000},
 markarth:{name:"Влиндрел-холл",price:8000},windhelm:{name:"Хьерим",price:12000},riften:{name:"Медовик",price:8000},
 morthal:{name:"Дом у тростников",price:4000},dawnstar:{name:"Северный очаг",price:4500},winterhold:{name:"Дом снежной тропы",price:4000},falkreath:{name:"Дом сосновой рощи",price:4500}
};
export const slots={body:"Тело",feet:"Ноги",head:"Голова",hands:"Руки",neck:"Амулет",ring:"Кольцо",weapon:"Оружие",shield:"Щит"};
export const equipment={
 cloth:{slot:"body",armor:0},leatherArmor:{slot:"body",armor:20},ironArmor:{slot:"body",armor:25},
 leatherBoots:{slot:"feet",armor:7},ironHelmet:{slot:"head",armor:12},leatherBracers:{slot:"hands",armor:5},
 amulet:{slot:"neck",armor:0},...extraEquipment
};
export const consumables={bread:{health:5},cheese:{health:10},apple:{health:3},stew:{health:15,stamina:10},healingPotion:{health:35},magickaPotion:{magicka:35},staminaPotion:{stamina:35},...extraConsumables};
export const trainers={
 whiterun:["oneHanded","smithing","alchemy"],solitude:["speech","lightArmor"],
 markarth:["heavyArmor","enchanting"],morthal:["conjuration","restoration"],
 dawnstar:["twoHanded","block"],winterhold:["alteration","destruction","illusion","enchanting"],
 windhelm:["archery","twoHanded"],riften:["sneak","lockpicking","pickpocket"],falkreath:["archery","alchemy"]
};
export const trainingPrice=(hero,id)=>Math.max(1,Math.round((20+skillValue(hero,id)*2)*(1-perkBonus(hero,"study",id))));
export const availableTraining=hero=>Math.max(0,5-(hero.training?.[level(hero.xp)]||0));
export const levelPoints=hero=>Math.max(0,level(hero.xp)-1-(hero.attributePointsUsed||0));
export const armorRating=hero=>Object.values(hero.equipped||{}).reduce((sum,id)=>sum+enhancedValue(hero,id,equipment[id]?.armor||0),0);
export const weaponRating=hero=>enhancedValue(hero,hero.equipped?.weapon,equipment[hero.equipped?.weapon]?.damage||0);
export const itemName=id=>goods.find(g=>g.id===id)?.name||id;
export const availableCount=(hero,id)=>Math.max(0,(hero.inventory[id]||0)-Math.max(reservedLoan(hero,id),reservedGear(hero,id),Object.values(hero.equipped||{}).filter(x=>x===id).length));
export function shops(place){
 const main=merchants[place];if(!main)return [];
 return [
 {id:"market",name:"Городской рынок",seller:"Торговцы владения",type:"general"},
 {id:"local",name:main.shop,seller:main.name,type:main.type},
 {id:"inn",name:inns[place][0],seller:inns[place][1],type:"food"}
 ];
}
export const shopAllows=(shop,item)=>!!shop&&(
 shop.type==="general"||shop.type==="alchemy"&&["ingredients","potions"].includes(item.category)||
 shop.type==="smith"&&["materials","equipment","weapons"].includes(item.category)||shop.type==="food"&&item.category==="food");
export const validSkill=id=>allSkills.some(([key])=>key===id);
