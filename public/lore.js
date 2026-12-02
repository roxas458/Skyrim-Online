// Fourth Era 201, before Civil War changes. Dialogue is original to this adaptation.
export const courts = {
 whiterun:{palace:"Драконий Предел",jarl:"Балгруф Старший",steward:"Провентус Авениччи",housecarl:"Айрилет",mage:"Фаренгар Тайный Огонь",thanes:[],politics:"Нейтралитет",line:"Вайтран стоит на перепутье. Мне важны безопасность дорог и благополучие горожан."},
 solitude:{palace:"Синий дворец",jarl:"Элисиф Прекрасная",steward:"Фолк Огнебород",housecarl:"Болгейр Медвежий Коготь",mage:"Сибилла Стентор",thanes:["Эрикур","Брюлинг"],politics:"Империя",line:"Хаафингару нужен мир. Помоги жителям, и двор запомнит твои заслуги."},
 markarth:{palace:"Подкаменная крепость",jarl:"Игмунд",steward:"Раерек",housecarl:"Фалин",mage:"Колсельмо",thanes:[],politics:"Империя",line:"Богатство Предела зависит от шахт и торговли. Береги доверие местных жителей."},
 morthal:{palace:"Зал Высокой Луны",jarl:"Идгрод Чёрная",steward:"Асфур",housecarl:"Горм",mage:null,thanes:[],politics:"Империя",line:"Туманы Хьялмарка скрывают многое. Иногда помощь соседу важнее громких обещаний."},
 dawnstar:{palace:"Белый зал",jarl:"Скальд Старший",steward:null,housecarl:"Йод",mage:"Мадена",thanes:[],politics:"Братья Бури",line:"Белый Берег держится трудом шахтёров и моряков. Докажи, что на тебя можно положиться."},
 winterhold:{palace:"Длинный дом ярла",jarl:"Корир",steward:"Малур Селот",housecarl:null,mage:null,thanes:[],politics:"Братья Бури",line:"Винтерхолд помнит Великое обрушение. Нашим жителям нужны припасы и помощь."},
 windhelm:{palace:"Королевский дворец",jarl:"Ульфрик Буревестник",steward:"Йорлейф",housecarl:"Галмар Каменный Кулак",mage:"Вунферт Неживой",thanes:[],politics:"Братья Бури",line:"Истмарк ценит верность и самостоятельность. Начни с помощи людям нашего владения."},
 riften:{palace:"Крепость Миствейл",jarl:"Лайла Рука Закона",steward:"Ануриэль",housecarl:"Унмид Снежная Поступь",mage:"Вайландрия",thanes:[],politics:"Братья Бури",line:"Рифтену нужны честные торговцы и спокойные улицы. Заслужи доверие горожан."},
 falkreath:{palace:"Длинный дом ярла",jarl:"Сиддгейр",steward:"Ненья",housecarl:"Хелвард",mage:null,thanes:["Денгейр Стунский"],politics:"Империя",line:"Фолкриту нужны надёжные поставки. Управляющий расскажет, чем ты можешь помочь."},
};
export const merchants = {
 whiterun:{name:"Белетор",shop:"Товары Белетора",type:"general"},
 solitude:{name:"Сайма",shop:"Всякая всячина",type:"general"},
 markarth:{name:"Лисбет",shop:"Арнлейф и сыновья",type:"general"},
 morthal:{name:"Лами",shop:"Хижина тауматурга",type:"alchemy"},
 dawnstar:{name:"Рустлейф",shop:"Кузница Рустлейфа",type:"smith"},
 winterhold:{name:"Бирна",shop:"Товары Бирны",type:"general"},
 windhelm:{name:"Ревин Садри",shop:"Подержанные товары Садри",type:"general"},
 riften:{name:"Берси Медовая Рука",shop:"Пешка",type:"general"},
 falkreath:{name:"Солаф",shop:"Сосновые товары",type:"general"},
};
export const raceOrigins=["Скайрим","Сиродил","Хай Рок","Хаммерфелл","Саммерсет","Морровинд","Валенвуд","Орсиниум","Эльсвейр","Чернотопье"];
export const raceNames=["Норд","Имперец","Бретонец","Редгард","Альтмер","Данмер","Босмер","Орсимер","Каджит","Аргонианин"];
export const portraitPath=race=>"/art/races/"+race+".svg";
export const thaneThreshold=15;
export const recipes=[
 {id:"cloth",name:"Походная одежда",requires:{hide:2,linen:1},cost:0},
 {id:"ingot",name:"Железный слиток",requires:{iron:2},cost:0},
 {id:"supply",name:"Дорожный набор",requires:{bread:1,cheese:1,linen:1},cost:0},
 {id:"leatherBoots",name:"Кожаные сапоги",requires:{hide:2,linen:1},cost:0,skill:"smithing"},
 {id:"leatherArmor",name:"Кожаная броня",requires:{hide:4,linen:2},cost:0,skill:"smithing"},
 {id:"ironHelmet",name:"Железный шлем",requires:{ingot:2,hide:1},cost:0,skill:"smithing"},
 {id:"ironArmor",name:"Железная броня",requires:{ingot:4,hide:2},cost:0,skill:"smithing"},
 {id:"leatherBracers",name:"Кожаные наручи",requires:{hide:1,linen:1},cost:0,skill:"smithing"},
];
