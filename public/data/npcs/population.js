// Original adult residents. Stable ids do not depend on world time or array sorting.
export const professions={
 smith:{name:"Кузнец",work:"Ремесло",bio:"Изготавливает и ремонтирует хозяйственные предметы.",start:7,end:18,topic:"В мастерской всегда нужны материалы.",item:"iron"},
 tailor:{name:"Портной",work:"Пошив одежды",bio:"Работает с тканью и кожей.",start:8,end:17,topic:"Хорошая ткань приходит из разных владений.",item:"linen"},
 baker:{name:"Пекарь",work:"Выпечка",bio:"Готовит хлеб для жителей и путников.",start:5,end:15,topic:"Урожай определяет запасы муки.",item:"wheat"},
 herbalist:{name:"Травник",work:"Сбор трав",bio:"Знает местные растения и снабжает мастерские.",start:7,end:16,topic:"В каждом владении растут свои травы.",item:"herb"},
 carpenter:{name:"Плотник",work:"Работа с деревом",bio:"Поддерживает дома и хозяйственные постройки.",start:7,end:17,topic:"У каждого дома своя история.",item:"hide"},
 scribe:{name:"Писарь",work:"Ведение записей",bio:"Записывает договоры и ведёт переписку.",start:9,end:17,topic:"Путевые записи помогают помнить прошлое.",item:"book"},
 fisher:{name:"Рыбак",work:"Рыбный промысел",bio:"Доставляет улов на местный рынок.",start:6,end:16,topic:"Вода и погода меняют распорядок дня.",item:"salt"},
 courier:{name:"Посыльный",work:"Доставка писем",bio:"Помогает жителям обмениваться письмами.",start:8,end:18,topic:"Новости путешествуют вместе с письмами.",item:"bread"}
};
export const professionDialogue={
 smith:["Как дела в мастерской?","Я занимаюсь ремеслом и ремонтирую вещи для местных.","Что нужно мастерской?","Надёжные поставки материалов помогают выполнять заказы."],
 tailor:["Что ты шьёшь?","Дорожную одежду, плащи и повседневные вещи.","Что ценят твои покупатели?","Удобство, прочность ткани и аккуратную работу."],
 baker:["Как проходит твой день?","Встаю рано, чтобы к открытию рынка подготовить хлеб.","Откуда поступают припасы?","Фермеры и обозы привозят зерно."],
 herbalist:["Какие растения здесь встречаются?","Местные луга и леса дают много разных ингредиентов.","Что полезно знать о травничестве?","Наблюдай за природой и уважай её."],
 carpenter:["Чем занимаешься?","Ремонтирую дома и мебель, помогаю местным хозяйствам.","Какие заказы бывают?","В основном повседневные работы, особенно перед зимой."],
 scribe:["Что ты записываешь?","Письма, договоры и истории путешественников.","Как сохраняются знания?","Хорошо организованные записи переживают многие поколения."],
 fisher:["Как идут дела у рыбаков?","Погода меняется, но рынку всегда нужны свежие припасы.","Что важно в твоём ремесле?","Терпение и уважение к воде."],
 courier:["Куда доставляешь письма?","В разные дома поселения и к местным торговцам.","Что важнее всего для посыльного?","Надёжность и аккуратность."]
};
const capitalRoles=["smith","tailor","baker","herbalist","carpenter","scribe","fisher","courier","merchant","worker","resident","farmer","smith","tailor","baker","herbalist","carpenter","scribe","courier","worker"];
const villageRoles=["farmer","worker","carpenter","herbalist","baker","resident","tailor","courier"];
// Each settlement is connected to a nearby labour market.
const destinations={
 whiterun:"riverwood",solitude:"dragonbridge",markarth:"karthwasten",morthal:"stonehills",dawnstar:"stonehills",winterhold:"windhelm",windhelm:"kynesgrove",riften:"shorsstone",falkreath:"riverwood",
 riverwood:"whiterun",rorikstead:"whiterun",ivarstead:"riften",dragonbridge:"solitude",karthwasten:"markarth",shorsstone:"riften",darkwater:"windhelm",kynesgrove:"windhelm",stonehills:"morthal"
};
const male=["Арен","Бальден","Велмар","Герон","Дален","Эрвин","Иварн","Йорен","Келмар","Лорик","Мерлан","Норрик","Орвен","Ральден","Севир","Талвин","Ульвен","Фарен","Харвин","Эльдор"];
const female=["Арина","Бренна","Велена","Гелия","Далия","Эвера","Ильвена","Йорна","Калена","Лиара","Мирена","Норина","Орлина","Равена","Селина","Талия","Ульвия","Фарина","Хелена","Элвина"];
const surnames=["Вереск","Северный Ветер","Ясный Ручей","Медный Лист","Тихий Холм","Серый Камень","Речной Путь","Рассвет","Белая Сосна","Золотая Ветвь","Лунная Роща","Дальний Берег","Горный Свет","Снежная Тропа","Синий Лен","Старый Дуб","Тёплый Очаг","Звёздный Путь"];
export function generatedPopulation(place,index,capital){
 const pool=capital?capitalRoles:villageRoles;
 return pool.map((role,i)=>{
  const sex=(i+index)%2,names=sex?female:male;
  const name=names[(i+index*3)%names.length]+" "+surnames[index];
  const migration=i>=pool.length-2?{route:[place,destinations[place]],index:index*2+i%2,purpose:"Сезонная работа",stayDays:3}:null;
  return {id:place+"-population-"+String(i).padStart(2,"0"),place,name,role,workplace:professions[role]?.work||"Местное хозяйство",generated:true,sex,...(migration?{migration}:{})};
 });
}
