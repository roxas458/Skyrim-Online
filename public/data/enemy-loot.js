// Fantasy game rewards use existing inventory IDs.
const rows=[
 ["bandit",8,["bread","linen","apple"],["healingPotion","ingot"],["garnet","amulet"]],
 ["outlaw",8,["bread","cloth","linen"],["staminaPotion","ingot"],["garnet","amethyst"]],
 ["mage",12,["herb","lavender","linen"],["magickaPotion","book"],["sapphire","amulet"]],
 ["necromancer",14,["salt","herb","linen"],["magickaPotion","book"],["amethyst","sapphire"]],
 ["draugr",15,["linen","salt","iron"],["ingot","book"],["garnet","ruby"]],
 ["falmer",14,["herb","hide","iron"],["healingPotion","ingot"],["amethyst","emerald"]],
 ["dwemer",18,["iron","ingot"],["dwarvenIngot"],["sapphire","emerald"]],
 ["spriggan",12,["herb","lavender"],["blueFlower","healingPotion"],["amethyst","emerald"]],
 ["troll",12,["hide","herb"],["staminaPotion","iron"],["garnet","ruby"]],
 ["frosttroll",16,["hide","salt"],["staminaPotion","ingot"],["sapphire","ruby"]],
 ["spider",8,["herb","salt"],["healingPotion","lavender"],["garnet","amethyst"]],
 ["giant",20,["hide","cheese"],["ingot","staminaPotion"],["emerald","ruby"]],
 ["wolf",8,["hide","herb"],["staminaPotion","lavender"],["garnet","amethyst"]],
 ["vampire",16,["linen","salt"],["magickaPotion","book"],["ruby","amulet"]],
 ["forsworn",10,["hide","herb"],["healingPotion","linen"],["garnet","amethyst"]],
 ["skeleton",8,["iron","linen"],["ingot"],["garnet"]],
 ["bear",12,["hide","bearPelt"],["staminaPotion"],["garnet"]],
 ["sabercat",12,["hide","herb"],["staminaPotion"],["amethyst"]],
 ["icewraith",12,["salt","lichen"],["magickaPotion"],["sapphire"]]
];
export const lootProfiles=Object.freeze(Object.fromEntries(rows.map(([id,minutes,common,uncommon,rare])=>[id,Object.freeze({minutes,common:Object.freeze(common),uncommon:Object.freeze(uncommon),rare:Object.freeze(rare)})])));
export const lootRarity=Object.freeze({common:"Обычная",uncommon:"Необычная",rare:"Редкая"});
export function enemySlot(id){if(typeof id!=="string"||!id.startsWith("enemy:"))return null;const m=id.match(/^(.+):([0-9]+):([0-9]+)$/);return m?m[1]+":"+m[3]:null;}
export function recoveryUntil(member,completedAt,windowEnd){return Math.max(windowEnd,completedAt+(lootProfiles[member.type]?.minutes||10)*60000);}

// Additional pools for newly generated loadouts only; saved version-1 claims retain their original table.
const added={forsworn:[["linenRoll"],["wolfPelt"],["garnetRing"]],skeleton:[["linenRoll"],["silverIngot"],["silverNecklace"]],bear:[["wolfPelt"],["healingPotion"],["ruby"]],sabercat:[["foxPelt"],["vigorMinor"],["ruby"]],icewraith:[["snowberries"],["focusMinor"],["greaterSoulGem"]],bandit:[["linenRoll","woodenBowl"],["vigorMinor","garnetRing"],["silverGoblet","rubyNecklace"]],outlaw:[["parchment","travelBlanket"],["focusMinor","amethystRing"],["silverNecklace"]],mage:[["glowMushroom","quill"],["focusMinor","lesserSoulGem"],["focusGreater","greaterSoulGem"]],necromancer:[["hangingMoss","inkBottle"],["renewalMinor","lesserSoulGem"],["renewalGreater","greaterSoulGem"]],draugr:[["linenRoll"],["garnetRing","silverNecklace"],["nordHeroSword"]],falmer:[["chitinPlate","glowMushroom"],["nirnroot","chitinPlate"],["amethystRing"]],dwemer:[["dwemerScrap","dwemerCup"],["quicksilverIngot","lesserSoulGem"],["greaterSoulGem","flawlessSapphire"]],spriggan:[["hangingMoss","lichen"],["nirnroot"],["harmonyPotion"]],troll:[["bearPelt"],["vigorMinor"],["vigorGreater"]],frosttroll:[["lichen"],["renewalMinor"],["renewalGreater"]],spider:[["chitinPlate"],["glowMushroom"],["amethystRing"]],giant:[["cheeseWedge"],["mammothTusk"],["garnetRing"]],wolf:[["wolfPelt"],["foxPelt"],["garnetRing"]],vampire:[["parchment"],["renewalMinor"],["rubyNecklace"]]};
export const expandedLootProfiles=Object.freeze(Object.fromEntries(Object.entries(lootProfiles).map(([id,p])=>[id,Object.freeze({...p,...Object.fromEntries(["common","uncommon","rare"].map((k,i)=>[k,Object.freeze([...p[k],...(added[id]?.[i]||[])])]))})])));
