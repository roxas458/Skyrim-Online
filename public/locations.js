import {expansionRows} from "./data/map-expansion.js";
import {atlasPoint} from "./data/atlas-coordinates.js";
import {newAtlasPoints} from "./data/atlas-expansion-2.js";
// Lore locations; approximate normalized map anchors, not surveyed worldspace coordinates.
export const siteTypes={
 village:{name:"Поселение",symbol:"⌂",action:"Помочь жителям",resource:"herb"},
 mine:{name:"Шахта",symbol:"◆",action:"Добыть руду",resource:"iron"},
 fort:{name:"Крепость",symbol:"♜",action:"Осмотреть окрестности"},
 ruin:{name:"Руины",symbol:"◇",action:"Исследовать памятник"},
 cave:{name:"Пещера",symbol:"◈",action:"Изучить вход"},
 landmark:{name:"Достопримечательность",symbol:"✦",action:"Изучить местность"},
 farm:{name:"Ферма",symbol:"❧",action:"Собрать урожай",resource:"wheat"},
 mill:{name:"Мельница и мастерская",symbol:"⚙",action:"Получить материалы",resource:"linen"},
 shrine:{name:"Святилище и камень",symbol:"✧",action:"Осмотреть памятник"},
 camp:{name:"Лагерь и привал",symbol:"△",action:"Осмотреть местность"},
 tower:{name:"Башня",symbol:"♜",action:"Исследовать окрестности"},
 stronghold:{name:"Крепость-поселение",symbol:"⌂",action:"Осмотреть окрестности"},
 pass:{name:"Перевал",symbol:"⌃",action:"Осмотреть местность"},
 grove:{name:"Роща",symbol:"♧",action:"Собрать растения",resource:"herb"},
 dock:{name:"Пристань",symbol:"⚓",action:"Осмотреть окрестности"},
 stone:{name:"Камни-хранители",symbol:"✧",action:"Выбрать благословение"}
};
const legacySites=[
 ["riverwood","Ривервуд","whiterun",54,64,"village","Деревня на Белой реке с лесопилкой и трактиром."],
 ["rorikstead","Рорикстед","whiterun",32,53,"village","Фермерское поселение на западной окраине тундры."],
 ["ivarstead","Айварстед","riften",70,70,"village","Поселение у подножия Глотки Мира."],
 ["dragonbridge","Драконий Мост","solitude",29,36,"village","Поселение у древнего каменного моста."],
 ["karthwasten","Картвастен","markarth",20,42,"village","Поселение горняков среди скал Предела.","iron"],
 ["shorsstone","Камень Шора","riften",86,68,"village","Шахтёрская деревня на севере Рифта.","iron"],
 ["darkwater","Чёрный Брод","windhelm",78,59,"village","Небольшое поселение горняков на берегу реки.","iron"],
 ["kynesgrove","Роща Кин","windhelm",82,50,"village","Поселение среди лесов и горячих источников Истмарка."],
 ["stonehills","Каменные Холмы","morthal",43,40,"village","Поселение возле рудника к востоку от Морфала.","iron"],
 ["helgen","Хелген","falkreath",55,77,"fort","Разрушенное укреплённое поселение на юге Скайрима."],
 ["fortgreymoor","Форт Греймур","whiterun",47,57,"fort","Каменное укрепление на западной дороге из Вайтрана."],
 ["fortsungard","Форт Сангард","markarth",29,62,"fort","Крепость над дорогами Предела."],
 ["fortsnowhawk","Форт Сноухок","morthal",33,42,"fort","Старое укрепление в болотах Хьялмарка."],
 ["fortdunstad","Форт Дунстад","dawnstar",53,34,"fort","Северная крепость среди заснеженных холмов."],
 ["fortamol","Форт Амол","windhelm",73,54,"fort","Укрепление близ долины Белой реки."],
 ["bleakfalls","Ветреный пик","whiterun",49,65,"ruin","Древний нордский храм над Ривервудом."],
 ["ustengrav","Устенгрев","morthal",39,30,"ruin","Древние нордские погребальные сооружения в Хьялмарке."],
 ["saarthal","Саартал","winterhold",69,31,"ruin","Остатки древнего поселения неподалёку от Коллегии."],
 ["labyrinthian","Лабиринтиан","morthal",41,45,"ruin","Обширный комплекс нордских развалин в горах."],
 ["volunruud","Волундруд","whiterun",54,44,"ruin","Древняя гробница в северной части владения Вайтран."],
 ["avanch nzel","Аванчнзел","riften",75,85,"ruin","Двемерские руины на юге Рифта."],
 ["mzulft","Мзулфт","windhelm",87,51,"ruin","Двемерский комплекс в горах Истмарка."],
 ["haltedstream","Лагерь Чистых родников","whiterun",56,49,"mine","Место добычи железной руды к северу от Вайтрана."],
 ["kolskeggr","Колскеггр","markarth",25,49,"mine","Золотая шахта на берегу реки Карт."],
 ["gloombound","Сумрачная шахта","windhelm",91,48,"mine","Рудник у орочьей крепости Нарзулбур."],
 ["lefthand","Леворучная шахта","markarth",20,54,"mine","Шахта в окрестностях Маркарта."],
 ["embershard","Факельная шахта","falkreath",52,70,"mine","Небольшой рудник у дороги между Хелгеном и Ривервудом."],
 ["highhrothgar","Высокий Хротгар","whiterun",64,65,"landmark","Монастырь Седобородых высоко над долинами Скайрима."],
 ["throat","Глотка Мира","whiterun",66,62,"landmark","Высочайшая вершина Скайрима."],
 ["azurashrine","Святилище Азуры","winterhold",77,33,"landmark","Высокогорное святилище Азуры."],
 ["orphanrock","Сиротская скала","falkreath",60,76,"landmark","Скалистая возвышенность близ дороги к Хелгену."],
 ["bloatedmans","Грот Утопленника","falkreath",43,65,"cave","Лесная пещера на северной границе Фолкрита."],
 ["brokenfang","Пещера Сломанный Клык","whiterun",43,60,"cave","Каменистая пещера в западной части тундры."],
 ["shadowgreen","Пещера Зелёная Тень","solitude",34,21,"cave","Пещера среди северных скал Хаафингара."],
 ["guardian","Камни-хранители","falkreath",48,70,"stone","Три древних камня: Воина, Мага и Вора."]
].map(([id,name,hold,x,y,type,desc,resource])=>({id:id.replaceAll(" ",""),name,hold,x,y,type,desc,resource:resource||siteTypes[type].resource||null}));
const descriptions={farm:"Хозяйство на землях владения. Здесь можно пополнить запас урожая.",mill:"Местная мастерская и пункт получения дорожных материалов.",shrine:"Историческое место для осмотра и записи в путевой дневник.",camp:"Небольшой участок для отдыха и исследования окрестностей.",tower:"Старинная башня и прилегающий участок для исследования.",stronghold:"Поселение за укреплёнными стенами; пока доступен внешний участок.",pass:"Горная тропа для исследования.",grove:"Природный участок, где можно собирать растения.",dock:"Прибрежное место для осмотра.",village:"Поселение; пока доступна внешняя территория.",mine:"Рудник с доступным игровым ресурсом.",fort:"Укрепление; пока доступен внешний участок.",ruin:"Древние сооружения; пока доступен внешний участок.",cave:"Вход в пещеру; пока доступен внешний участок.",landmark:"Место для исследования и записи в путевой дневник."};
// Distinct local harvests use the existing inventory catalog; no coordinate changes.
const atlasHarvests=Object.freeze({"witchmist-grove":"deathbell","shrouded-grove":"snowberries","evergreen-grove":"juniper","salvius-farm":"cabbage","goldenhills-plantation":"potato"});
export const sites=[...legacySites,...expansionRows.map(([id,name,hold,x,y,type,origin])=>({id,name,hold,x,y,type,origin,expanded:true,desc:descriptions[type],resource:siteTypes[type].resource||null}))].map(p=>({...p,...atlasPoint(p.id,p.x,p.y)})).concat(newAtlasPoints.map(p=>({...p,desc:p.exteriorOnly?descriptions[p.type]:p.name+" — доступны исследования, местные записи и помещения.",resource:atlasHarvests[p.id]||siteTypes[p.type].resource||null})));
const sitesById=new Map(sites.map(p=>[p.id,p]));
export const site=id=>sitesById.get(id);
export const canSurveySite=p=>!!p&&!p.resource&&p.type!=="stone"&&Object.hasOwn(siteTypes,p.type);
export const guardianNames={warrior:"Камень Воина",mage:"Камень Мага",thief:"Камень Вора"};
export const siteCooldown=60000;
