// Original game balance values; these are virtual items, not real equipment specifications.
const item=(id,name,category,base,weight,art,color,attributes={})=>Object.freeze({id,name,category,base,weight,art,color,icon:({weapons:"star",equipment:"layers",potions:"flower",food:"flower",ingredients:"flower",materials:"gem",misc:"bag"})[category],...attributes});
const weaponRows=[
 ["steelBow","Стальной лук",108,6,"bow","#b8bdc2",10],
 ["ancientNordAxe","Древний нордский топор",58,11,"axe","#8a8171",10],
 ["ancientNordGreatsword","Древний нордский двуручный меч",108,17,"greatsword","#8a8171",16],
 ["ancientNordBattleaxe","Древняя нордская секира",126,19,"battleaxe","#8a8171",17],
 ["ancientNordBow","Древний нордский лук",65,6,"bow","#8a8171",9],
 ["nordHeroSword","Меч героя-норда",155,9,"sword","#b8b1a0",12],
 ["nordHeroAxe","Топор героя-норда",175,11,"axe","#b8b1a0",13],
 ["nordHeroGreatsword","Двуручный меч героя-норда",250,17,"greatsword","#b8b1a0",19],
 ["nordHeroBattleaxe","Секира героя-норда",275,19,"battleaxe","#b8b1a0",20],
 ["forswornSword","Меч Изгоев",105,8,"sword","#a4987b",12],
 ["forswornAxe","Топор Изгоев",118,9,"axe","#a4987b",13],
 ["falmerSword","Фалмерский меч",130,10,"sword","#8f9b85",13],
 ["falmerAxe","Фалмерский топор",145,12,"axe","#8f9b85",14],
 ["falmerBow","Фалмерский лук",145,7,"bow","#8f9b85",12],
 ["silverSword","Серебряный меч",110,7,"sword","#c9ced6",11],
 ["silverGreatsword","Серебряный двуручный меч",185,14,"greatsword","#c9ced6",18],
 ["scimitar","Скимитар",125,8,"sword","#bbc0c6",12],
 ["nordicSword","Нордский меч",255,10,"sword","#aeb8bf",17],
 ["nordicDagger","Нордский кинжал",105,3,"dagger","#aeb8bf",13],
 ["nordicAxe","Нордский топор",290,12,"axe","#aeb8bf",18],
 ["nordicMace","Нордская булава",325,14,"mace","#aeb8bf",19],
 ["nordicGreatsword","Нордский двуручный меч",490,18,"greatsword","#aeb8bf",24],
 ["nordicBattleaxe","Нордская секира",545,20,"battleaxe","#aeb8bf",25],
 ["nordicWarhammer","Нордский молот",590,23,"warhammer","#aeb8bf",27],
 ["nordicBow","Нордский лук",310,8,"bow","#aeb8bf",16]
];
const sets=[
 ["fur","Меховая броня","Меховой шлем","Меховые сапоги","Меховые наручи",null,115,10,3,"#98785e"],
 ["scaled","Чешуйчатая броня","Чешуйчатый шлем","Чешуйчатые сапоги","Чешуйчатые наручи",null,460,24,7,"#b6a384"],
 ["steelPlate","Стальная пластинчатая броня","Стальной пластинчатый шлем","Стальные пластинчатые сапоги","Стальные пластинчатые наручи",null,860,36,32,"#b4bac2"],
 ["falmer","Фалмерская броня","Фалмерский шлем","Фалмерские сапоги","Фалмерские наручи","Фалмерский щит",620,28,20,"#82917b"],
 ["forsworn","Броня Изгоев","Головной убор Изгоев","Сапоги Изгоев","Наручи Изгоев",null,310,19,6,"#a18a69"],
 ["guard","Броня стражника","Шлем стражника","Сапоги стражника","Наручи стражника","Щит стражника",350,22,10,"#b7a05f"],
 ["stormcloak","Броня Братьев Бури","Шлем Братьев Бури","Сапоги Братьев Бури","Наручи Братьев Бури","Щит Братьев Бури",350,22,10,"#55758b"]
];
const armor=sets.flatMap(([id,body,head,feet,hands,shield,price,rating,weight,color])=>[
 ["Armor",body,"body",1,1,1],["Helmet",head,"head",.4,.4,.18],["Boots",feet,"feet",.3,.28,.2],["Bracers",hands,"hands",.26,.24,.14],["Shield",shield,"shield",.55,.65,.4]
].filter(r=>r[1]).map(([suffix,name,slot,p,a,w])=>item(id+suffix,name,"equipment",Math.round(price*p),Math.round(weight*w*10)/10,slot,color,{equip:{slot,armor:Math.max(1,Math.round(rating*a))}})));
const jewelry=[
 ["amethystRing","Кольцо с аметистом","ring",125,"#b88ed4"],["garnetRing","Кольцо с гранатом","ring",100,"#b65e62"],["diamondRing","Кольцо с бриллиантом","ring",420,"#cedbdf"],["silverNecklace","Серебряное ожерелье","neck",100,"#c0c5d0"],["goldNecklace","Золотое ожерелье","neck",180,"#d4b264"],["rubyNecklace","Рубиновое ожерелье","neck",250,"#c26968"],["sapphireNecklace","Сапфировое ожерелье","neck",300,"#7e99d5"],["emeraldNecklace","Изумрудное ожерелье","neck",350,"#6cb68d"]
].map(([id,name,slot,base,color])=>item(id,name,"equipment",base,.3,slot,color,{equip:{slot,armor:0}}));
const potionRows=[
 ["vigorMinor","Малый эликсир бодрости",38,{health:20,stamina:20},"#b88352"],
 ["vigorGreater","Большой эликсир бодрости",112,{health:55,stamina:55},"#b88352"],
 ["focusMinor","Малый эликсир сосредоточения",38,{magicka:20,stamina:20},"#6996b0"],
 ["focusGreater","Большой эликсир сосредоточения",112,{magicka:55,stamina:55},"#6996b0"],
 ["renewalMinor","Малый эликсир обновления",40,{health:20,magicka:20},"#a67fba"],
 ["renewalGreater","Большой эликсир обновления",120,{health:55,magicka:55},"#a67fba"],
 ["harmonyPotion","Эликсир равновесия",78,{health:25,magicka:25,stamina:25},"#baad77"],
 ["harmonyGreater","Большой эликсир равновесия",220,{health:65,magicka:65,stamina:65},"#baad77"]
];
const ingredients=[
 ["nirnroot","Корень Нирна",18,"#a9cfb8"],["crimsonNirnroot","Алый корень Нирна",40,"#bd4a55"],["deathbell","Ядовитый колокольчик",12,"#896eae"],["nightshade","Паслён",10,"#9380ae"],["hangingMoss","Бородатый мох",9,"#88915f"],["snowberryBlossom","Цветок снежных ягод",8,"#d5a5b0"],["lichen","Гигантский лишайник",11,"#8d9f70"],["flyAmanita","Мухомор",9,"#bd655e"],["impStool","Бесовский гриб",10,"#b3a78a"],["glowMushroom","Светящийся гриб",18,"#91bda5"],["moonSugarCrystal","Лунная пыль (магический реагент)",22,"#d1cebd"],["fairyMote","Светлячковая пыль",14,"#d6c683"]
].filter(r=>r[0]!=="moonSugarCrystal").map(([id,name,base,color])=>item(id,name,"ingredients",base,.1,"herb",color));
const materials=[
 ["quicksilverIngot","Ртутный слиток",85,1,"ingot","#b2b9c9"],["refinedMoonstone","Очищенный лунный камень",95,1,"gem","#e0d4b3"],["chitinPlate","Хитиновая пластина",28,1,"hide","#c0a482"],["dwemerScrap","Двемерский металлолом",22,2,"ingot","#a08b57"],["wolfPelt","Волчья шкура",19,1,"hide","#85837b"],["bearPelt","Медвежья шкура",35,2,"hide","#76553f"],["foxPelt","Лисья шкурка",14,.5,"hide","#ad7755"],["mammothTusk","Бивень мамонта",90,3,"gem","#d8ceb4"],["lesserSoulGem","Малый камень душ",45,.2,"gem","#aca4d5"],["greaterSoulGem","Большой камень душ",145,.4,"gem","#9aadd1"],["flawlessRuby","Безупречный рубин",240,.1,"gem","#dd7c81"],["flawlessSapphire","Безупречный сапфир",320,.1,"gem","#9aadeb"]
].map(([id,name,base,weight,art,color])=>item(id,name,"materials",base,weight,art,color));
const food=[
 ["vegetableSoup","Овощной суп",12,.7,{health:12,stamina:8},"stew","#97ad6a"],["mushroomStew","Грибная похлёбка",14,.7,{health:15,stamina:5},"stew","#a59678"],["cheeseWedge","Ломтик козьего сыра",5,.2,{health:5},"cheese","#e2ce8a"],["bakedPotato","Печёный картофель",5,.3,{health:6},"produce","#ae945f"],["honeyCake","Медовая лепёшка",10,.3,{health:9,stamina:5},"bread","#cf9e5e"],["berryPie","Ягодный пирог",14,.5,{health:14,stamina:4},"bread","#ba8a78"],["carrotSoup","Морковный суп",9,.5,{health:10,stamina:4},"stew","#c58a51"],["warmMilk","Тёплое молоко",7,.4,{health:5,stamina:5},"food","#e3ddc8"]
].map(([id,name,base,weight,effect,art,color])=>item(id,name,"food",base,weight,art,color,{effect}));
const misc=[
 ["silverGoblet","Серебряный кубок",30,.4,"vessel","#bbc3cb"],["woodenBowl","Деревянная миска",4,.3,"vessel","#9b7955"],["ceramicJug","Глиняный кувшин",8,1,"vessel","#b78c70"],["linenRoll","Рулон ткани",12,.7,"linen","#cbc3ad"],["travelBlanket","Походное одеяло",20,1.5,"linen","#8c927d"],["quill","Писчее перо",3,.1,"quill","#b7b2aa"],["inkBottle","Чернильница",7,.3,"potion","#414b68"],["parchment","Пергамент",5,.1,"linen","#d1c5a4"],["dwemerCup","Двемерский кубок",45,.7,"vessel","#b8a06a"],["woodenFlute","Деревянная флейта",18,.4,"quill","#b78f63"]
].map(([id,name,base,weight,art,color])=>item(id,name,"misc",base,weight,art,color));
export const expansionGoods=Object.freeze([...weaponRows.map(([id,name,base,weight,art,color,damage])=>item(id,name,"weapons",base,weight,art,color,{equip:{slot:"weapon",damage}})),...armor,...jewelry,...potionRows.map(([id,name,base,effect,color])=>item(id,name,"potions",base,.5,"potion",color,{effect})),...ingredients,...materials,...food,...misc]);
