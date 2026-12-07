import {sites,site} from "./locations.js";
import {atlasPoint} from "./data/atlas-coordinates.js";
import {routeSample,journeyFraction} from "./route-geometry.js";
export const cities = [
  {
    id: "whiterun",
    name: "Вайтран",
    hold: "Владение Вайтран",
    x: 55.4,
    y: 56.9,
    sigil: "horse",
    kind: "Торговый город",
    desc: "Над золотистой тундрой возвышается Драконий Предел. У городских ворот сходятся дороги со всех концов Скайрима.",
    npc: "Эйра",
    role: "картограф",
    quest: "Письмо сквозь туман",
    to: "morthal",
    cargo: "Запечатанный атлас",
    line: "Туман поднялся выше сторожевых башен. Отнесёшь мои карты травнице в Морфал?",
    rumor: "На рассвете из Морфала пришла лодка с белым вереском.",
  },
  {
    id: "solitude",
    name: "Солитьюд",
    hold: "Хаафингар",
    x: 35.8,
    y: 27.7,
    sigil: "tower",
    kind: "Портовая столица",
    desc: "Над морским проливом раскинулась каменная арка. Под её сводами ждут попутного ветра корабли.",
    npc: "Леон",
    role: "маякодержатель",
    quest: "Огни на севере",
    to: "dawnstar",
    cargo: "Линза маяка",
    line: "В Данстаре погас малый маяк. У меня есть новая линза для смотрителя.",
    rumor: "Барды собирают морские песни, которые слышали только во льдах.",
  },
  {
    id: "markarth",
    name: "Маркарт",
    hold: "Предел",
    x: 17.7,
    y: 51.3,
    sigil: "hammer",
    kind: "Двемерский город",
    desc: "Водопады струятся вдоль двемерских террас. На медных перилах до сих пор проступают древние знаки.",
    npc: "Дорвен",
    role: "каменотёс",
    quest: "Голос меди",
    to: "whiterun",
    cargo: "Медная отливка",
    line: "Руны проявились на остывшем металле. Картографу в Вайтране стоит увидеть отливку.",
    rumor: "Даже старые водяные колёса здесь звучат в разных тональностях.",
  },
  {
    id: "morthal",
    name: "Морфал",
    hold: "Хьялмарк",
    x: 37.1,
    y: 39.7,
    sigil: "moon",
    kind: "Болотное поселение",
    desc: "В сырых низинах Хьялмарка огни домов дрожат над водой. Деревянные мостки ведут к дому травницы.",
    npc: "Руна",
    role: "травница",
    quest: "Синий вереск",
    to: "solitude",
    cargo: "Связка вереска",
    line: "Эта редкая трава нужна лекарям Солитьюда. Сможешь доставить её свежей?",
    rumor: "На болоте зацвёл вереск цвета зимнего неба.",
  },
  {
    id: "dawnstar",
    name: "Данстар",
    hold: "Белый Берег",
    x: 49.1,
    y: 26.8,
    sigil: "star",
    kind: "Северная гавань",
    desc: "В гавани Белого Берега пахнет солью и смолой. На причале отмечают пути среди плавучих льдин.",
    npc: "Вильда",
    role: "лоцман",
    quest: "Кромка льда",
    to: "winterhold",
    cargo: "Ледовая карта",
    line: "Путь к Коллегии снова открыт. Учёным в Винтерхолде нужна моя карта льдов.",
    rumor: "Моряки заметили вдали бирюзовое сияние.",
  },
  {
    id: "winterhold",
    name: "Винтерхолд",
    hold: "Винтерхолд",
    x: 73.5,
    y: 26.6,
    sigil: "snow",
    kind: "Город Коллегии",
    desc: "Каменный мост парит над ледяным морем. У ворот Коллегии ветер переворачивает страницы путевого дневника.",
    npc: "Талви",
    role: "архивист",
    quest: "Звёздный счёт",
    to: "windhelm",
    cargo: "Звёздные таблицы",
    line: "Наши таблицы приливов надо сверить с журналом в порту Виндхельма.",
    rumor: "Новый телескоп различает трещины в леднике через весь залив.",
  },
  {
    id: "windhelm",
    name: "Виндхельм",
    hold: "Истмарк",
    x: 79.6,
    y: 45.1,
    sigil: "bear",
    kind: "Каменная крепость",
    desc: "Гранитный мост пересекает Белую реку. На стенах древней столицы даже летом лежит иней.",
    npc: "Идрис",
    role: "переписчик",
    quest: "Старая пристань",
    to: "riften",
    cargo: "Портовая книга",
    line: "В двух городах ведут одну старую книгу причалов. Доставишь её на юг?",
    rumor: "По реке сплавили первую в этом сезоне партию кедра.",
  },
  {
    id: "riften",
    name: "Рифтен",
    hold: "Рифт",
    x: 88.7,
    y: 82.4,
    sigil: "fish",
    kind: "Озёрный город",
    desc: "Под мостами рыночного квартала плещется озёрная вода. Между золотых берёз покачиваются лодки.",
    npc: "Лисса",
    role: "лодочница",
    quest: "Семена золотого леса",
    to: "falkreath",
    cargo: "Берёзовые семена",
    line: "Лесничий в Фолкрите хочет развести нашу золотую берёзу. Возьми мешочек семян.",
    rumor: "На озере рыбак выловил флягу с песней внутри.",
  },
  {
    id: "falkreath",
    name: "Фолкрит",
    hold: "Фолкрит",
    x: 37.7,
    y: 73.6,
    sigil: "tree",
    kind: "Лесное поселение",
    desc: "Высокие сосны обступают дома лесничих. Тропа за рекой уходит в горы Предела.",
    npc: "Хальвар",
    role: "лесничий",
    quest: "Кедровое колесо",
    to: "markarth",
    cargo: "Кедровая шестерня",
    line: "Вырезал новую шестерню для мельницы Маркарта. Поможешь закончить ремонт?",
    rumor: "В кедровой роще впервые за десять зим заметили белого оленя.",
  },
].map(p=>({...p,...atlasPoint(p.id,p.x,p.y)}));
const citiesById=new Map(cities.map(c=>[c.id,c]));
export const city = id=>citiesById.get(id);
export const races = [
  ["Норд", "Северный шаг", "Скорость ходьбы на 20% выше."],
  ["Имперец", "Звон монет", "Ещё 5 септимов за доставку."],
  ["Бретонец", "Память рун", "Ещё 5 опыта за доставку."],
  ["Редгард", "Дальний путь", "Скорость ходьбы на 20% выше."],
  ["Альтмер", "Дар учёного", "Ещё 5 опыта за доставку."],
  ["Данмер", "Чутьё искателя", "Собирает два ресурса за раз."],
  ["Босмер", "Знаток леса", "Собирает два ресурса за раз."],
  ["Орсимер", "Крепкая хватка", "Собирает два ресурса за раз."],
  ["Каджит", "Удачная сделка", "Ещё 5 септимов за доставку."],
  ["Аргонианин", "Болотная тропа", "Скорость ходьбы на 20% выше."],
];
export const factions = [
  "Имперский легион",
  "Братья Бури",
  "Талмор",
  "Соратники",
  "Коллегия Винтерхолда",
  "Гильдия воров",
  "Тёмное Братство",
  "Стража Рассвета",
  "Клан Волкихар",
  "Клинки",
  "Седобородые",
  "Изгои",
];
import {extraGoods} from "./catalog.js";
export const goods = [
  { id: "herb", name: "Горный цветок", base: 6, icon: "flower", category:"ingredients" },
  { id: "iron", name: "Железная руда", base: 10, icon: "gem", category:"materials" },
  { id: "hide", name: "Выделанная кожа", base: 14, icon: "layers", category:"materials" },
  { id:"bread",name:"Хлеб",base:4,icon:"coin",category:"food" },
  { id:"cheese",name:"Козий сыр",base:8,icon:"coin",category:"food" },
  { id:"apple",name:"Красное яблоко",base:3,icon:"flower",category:"food" },
  { id:"salt",name:"Соль",base:5,icon:"gem",category:"ingredients" },
  { id:"lavender",name:"Лаванда",base:7,icon:"flower",category:"ingredients" },
  { id:"linen",name:"Льняная ткань",base:9,icon:"layers",category:"materials" },
  { id:"ingot",name:"Железный слиток",base:26,icon:"gem",category:"materials" },
  { id:"cloth",name:"Походная одежда",base:45,icon:"layers",category:"equipment" },
  { id:"supply",name:"Дорожный набор",base:28,icon:"layers",category:"equipment" },
  { id:"book",name:"Путевые записи",base:18,icon:"book",category:"misc" },
  {id:"leatherArmor",name:"Кожаная броня",base:125,icon:"layers",category:"equipment"},
  {id:"ironArmor",name:"Железная броня",base:180,icon:"layers",category:"equipment"},
  {id:"leatherBoots",name:"Кожаные сапоги",base:30,icon:"layers",category:"equipment"},
  {id:"ironHelmet",name:"Железный шлем",base:60,icon:"layers",category:"equipment"},
  {id:"leatherBracers",name:"Кожаные наручи",base:25,icon:"layers",category:"equipment"},
  {id:"amulet",name:"Амулет Акатоша",base:70,icon:"gem",category:"equipment"},
  {id:"stew",name:"Овощное рагу",base:13,icon:"flower",category:"food"},
  {id:"healingPotion",name:"Зелье лечения",base:28,icon:"flower",category:"potions"},
  {id:"magickaPotion",name:"Зелье магии",base:28,icon:"flower",category:"potions"},
  {id:"staminaPotion",name:"Зелье выносливости",base:28,icon:"flower",category:"potions"},
  ...extraGoods,
];
export const level = (xp) => 1 + Math.floor(xp / 50);
export const messages = [
  "Всем доброго пути!",
  "Ищу попутчика.",
  "Встречаемся у ворот.",
  "Доставка завершена!",
  "Спасибо за помощь.",
];
export const reward = (race, kind) =>
  (kind === "gold" ? [1, 8] : [2, 4]).includes(race) ? 5 : 0;
export function travelTime(from, to, race) {
  return walkingSeconds(city(from), city(to), race);
}
export function climate(now = Date.now()) {
  const tick = Math.floor(now / 60000),
    hour = ((tick % 24) + 24) % 24;
  const weather = ["Ясно", "Лёгкий снег", "Облачно", "Туман", "Северный ветер"][
    Math.floor(tick / 8) % 5
  ];
  return {
    hour,
    weather,
    phase:
      hour < 6 || hour >= 21
        ? "Ночь"
        : hour < 9
          ? "Утро"
          : hour < 18
            ? "День"
            : "Вечер",
  };
}
export function price(good, place, now) {
  const i = cities.findIndex((c) => c.id === place);
  return good.base + ((i + Math.floor(now / 3600000)) % 5);
}

/** Daily supply contracts use the server's UTC calendar, not the accelerated world clock. */
export const contractDay = (now) => Math.floor(now / 86400000);
export function cityContract(place) {
  const index = cities.findIndex((c) => c.id === place);
  if (index < 0) return null;
  const good = goods[(index + 1) % 3];
  return { good, quantity: 2, gold: 2 * (good.base + 4) + 5, xp: 12 };
}
export function holdReputation(hero, place) {
  if (!hero || !city(place)) return 0;
  const deliveries = (hero.completed || []).filter(
    (id) => id === place || city(id)?.to === place,
  ).length;
  return deliveries * 2 + (hero.localContracts?.[place]?.total || 0) * 3;
}
export function reputationTitle(score) {
  return score >= 30 ? "Почётный житель" : score >= 15 ? "Союзник" :
    score >= 5 ? "Знакомый" : "Странник";
}

/* Capital anchors are visually estimated on the terrain, not surveyed. */
export const mapSource = "https://skyrimmap.com/downloads/skyrim-map-3584.jpg";
export const mapSourceHD = "https://skyrimmap.com/downloads/skyrim-map-full.jpg";
export const mapAspect = 7168 / 5888;
export function validPoint(p) {
  return !!p && Number.isFinite(p.x) && Number.isFinite(p.y) &&
    p.x >= 2 && p.x <= 98 && p.y >= 2 && p.y <= 98;
}
export const pointOf = p => ({x:p.x,y:p.y});
export const distance = (a,b) => Math.hypot((a.x-b.x)*mapAspect,a.y-b.y);
export function basePosition(h) {
  return validPoint(h?.position) ? pointOf(h.position) : pointOf(city(h?.place)||city("whiterun"));
}
export function worldPosition(h, now) {
  const origin=basePosition(h), j=h?.journey;
  if (!j) return origin;
  const from=validPoint(j.from)?j.from:origin, to=validPoint(j.target)?j.target:location(j.to);
  if (!to) return origin;
  const f=journeyFraction(j,now);
  if(Array.isArray(j.path)&&j.path.length>=2&&j.path.every(validPoint))return routeSample(j.path,f).position;
  return {x:from.x+(to.x-from.x)*f,y:from.y+(to.y-from.y)*f};
}
const atlasBuckets=new Map();
for(const [order,p] of [...cities,...sites].entries()){const key=Math.floor(p.x)+":"+Math.floor(p.y);let list=atlasBuckets.get(key);if(!list)atlasBuckets.set(key,list=[]);list.push({p,order});}
function nearestAnchor(point){
 if(!point||!Number.isFinite(point.x)||!Number.isFinite(point.y))return null;
 const x=Math.floor(point.x),y=Math.floor(point.y);let best=null,min=.75,rank=Infinity;
 for(let dx=-1;dx<=1;dx++)for(let dy=-1;dy<=1;dy++)for(const {p,order} of atlasBuckets.get((x+dx)+":"+(y+dy))||[]){
  const d=distance(p,point);if(d<=min&&(d<min||order<rank)){best=p;min=d;rank=order;}
 }
 return best;
}
export function nearbyCity(p){const at=nearestAnchor(p);return at&&citiesById.has(at.id)?at:null;}
export const WALK_SPEED=0.05;
export const SPRINT_MULTIPLIER=1.5;
export function walkingSeconds(from,to,race) {
 return Math.max(1,Math.ceil(distance(from,to)/(WALK_SPEED*([0,3,9].includes(race)?1.2:1))));
}
export function formatTravel(seconds){
 const t=Math.max(0,Math.ceil(seconds));
 if(t<60)return t+" сек.";
 const m=Math.floor(t/60),h=Math.floor(m/60);
 return h?h+" ч. "+(m%60)+" мин.":m+" мин. "+(t%60)+" сек.";
}

export function tradeQuote(g,place,now,hero) {
 const base=price(g,place,now), discount=Math.min(2,Math.floor(holdReputation(hero,place)/10));
 return {buy:Math.max(1,base-discount),sell:Math.max(1,base-3)};
}

export const location=id=>city(id)||site(id);
export function nearbySite(point){const at=nearestAnchor(point);return at&&!citiesById.has(at.id)?at:null;}
export const nearbyLocation=nearestAnchor;
export function currentLocation(hero){
 return hero&&!hero.journey?nearbyLocation(basePosition(hero)):null;
}
