// Fictional game economy: stable rarity and regional specialties for the expanded catalog.
import {expansionGoods} from "./data/items/expansion.js";
const expanded=new Set(expansionGoods.map(g=>g.id));
export const rarityLabels=Object.freeze({common:"Обычный",uncommon:"Необычный",rare:"Редкий"});
const rare=new Set(["crimsonNirnroot","harmonyGreater","diamondRing","flawlessRuby","flawlessSapphire","greaterSoulGem","mammothTusk"]);
const regional=[
 [/^(ancientNord|nordHero|nordic|stormcloak)/,["windhelm","dawnstar","whiterun"]],
 [/^(falmer|forsworn|dwemer|silver|quicksilver|chitin)/,["markarth"]],
 [/^(imperial|steelPlate|steelBow|scimitar)/,["solitude","dawnstar"]],
 [/^(fur|bearPelt|wolfPelt|foxPelt|scaled)/,["falkreath","whiterun"]],
 [/^(nirnroot|crimsonNirnroot|deathbell|nightshade|hangingMoss|lichen|flyAmanita|impStool|glowMushroom)/,["morthal","riften"]],
 [/^(vigor|focus|renewal|harmony|lesserSoulGem|greaterSoulGem)/,["winterhold","morthal"]],
 [/^(amethystRing|garnetRing|diamondRing|goldNecklace|rubyNecklace|sapphireNecklace|emeraldNecklace|flawless)/,["riften","solitude","markarth"]]
];
export function itemRarity(item){
 if(!item)return "common";
 return rare.has(item.id)||item.base>=500?"rare":item.base>=100?"uncommon":"common";
}
export function localSpecialty(item,place){return !!item&&regional.some(([pattern,holds])=>pattern.test(item.id)&&holds.includes(place));}
export function distributionStock(item,place,base,roll){
 if(!expanded.has(item.id))return base;
 const local=localSpecialty(item,place),rarity=itemRarity(item);
 // Keep every allowed item tradable; scarce stock is a lower target, not a ban.
 return rarity==="rare"?(local?3+roll%2:1):rarity==="uncommon"?(local?7+roll%3:2+roll%2):local?base+4:base;
}
const chestPools=Object.freeze({
 nord:Object.freeze([["ancientNordAxe","linenRoll","garnetRing"],["ancientNordBow","ancientNordGreatsword","silverNecklace"],["nordHeroSword","nordHeroAxe","nordHeroGreatsword","nordHeroBattleaxe","nordicSword"]]),
 dwemer:Object.freeze([["dwemerScrap","dwemerCup","quicksilverIngot"],["lesserSoulGem","refinedMoonstone","dwarvenIngot"],["greaterSoulGem","flawlessRuby","flawlessSapphire"]]),
 cave:Object.freeze([["glowMushroom","hangingMoss","lichen"],["nirnroot","chitinPlate","wolfPelt"],["renewalGreater","amethystRing","garnetRing","harmonyPotion"]])
});
const hash=s=>[...s].reduce((n,c)=>(Math.imul(n,31)+c.charCodeAt(0))>>>0,0);
export function chestBonus(theme,dungeon,floor){
 const pool=chestPools[theme]?.[floor];if(!pool)return null;
 return pool[hash(dungeon+":"+floor+":find-v1")%pool.length];
}
