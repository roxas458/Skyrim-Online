import {sites} from "./locations.js";
import {atlasResidentProfiles,atlasExtraRoles} from "./data/npcs/atlas-residents.js";
// Data only: original local stories and residents, not canonical interiors or character lists.
const profiles={
 farm:{industry:"Земледелие",roles:["farmer","farmer","baker","carpenter"],room:"Фермерский дом",record:"Хозяйственная книга",story:"Хозяева записывают урожай, припасы и помощь соседей. На полях каждый сезон оставляет свой след.",books:["bookHerbs","bookTrade"]},
 mill:{industry:"Ремесло и обработка материалов",roles:["worker","carpenter","smith","tailor"],room:"Мастерская",record:"Журнал заказов",story:"В старой тетради перечислены работы мастеров. Материалы и труд связывают это место с соседними поселениями.",books:["bookTrade","loreRoads"]},
 mine:{industry:"Горное дело",roles:["miner","miner","worker","smith"],room:"Дом рудокопов",record:"Записи рудокопов",story:"Работники ведут учёт припасов и находок. В записях остались имена мастеров прежних поколений.",books:["bookDwemer","bookTrade"]},
 dock:{industry:"Прибрежное хозяйство",roles:["fisher","fisher","courier","carpenter"],room:"Дом у пристани",record:"Журнал пристани",story:"В журнале отмечены перемены погоды и прибытие лодок. Местные семьи знают берега лучше любого атласа.",books:["bookTamriel","loreRoads"]},
 village:{industry:"Местное хозяйство",roles:["farmer","inn","worker","courier"],room:"Общий дом",record:"Летопись общины",story:"Жители собираются у общего очага, чтобы обсудить урожай, дороги и заботы семей.",books:["bookTales","bookHolds"]},
 stronghold:{industry:"Мастерство и хозяйство",roles:["smith","farmer","worker","scribe"],room:"Общинный зал",record:"Записи общины",story:"Здесь хранят память о мастерах и старых обычаях. Помощь соседям ценится выше громких обещаний.",books:["bookNord","bookHolds"]},
 ruin:{industry:"Древние сооружения",room:"Внешний зал руин",record:"Старинная надпись",story:"Уцелевшие камни рассказывают о ремесле и быте прежних обитателей. Не все строки можно прочесть.",books:["bookNord","bookDwemer"]},
 cave:{industry:"Природные пещеры",room:"Входная галерея",record:"Путевые отметки",story:"На стенах сохранились следы старых путников. Входная галерея позволяет укрыться от ветра и записать наблюдения.",books:["bookHerbs","loreRoads"]},
 tower:{industry:"Дорожные ориентиры",room:"Нижний ярус башни",record:"Записи смотрителя",story:"Старые отметки на камне напоминают о путешествиях и смене времён года. Отсюда когда-то наблюдали за дорогами.",books:["bookHolds","loreRoads"]},
 fort:{industry:"Исторические укрепления",room:"Внешняя палата",record:"Фрагмент хроники",story:"В остатках каменных залов сохранилась память о людях, когда-то живших здесь. Время изменило назначение этих стен.",books:["bookNord","bookHolds"]},
 camp:{industry:"Дорожные привалы",room:"Укрытие путников",record:"Записка странника",story:"У очага путники оставляли короткие записи о погоде, маршрутах и встречах.",books:["loreRoads","bookTales"]},
 grove:{industry:"Природа и растения",story:"Сезон меняет цвета и запахи этой рощи. Травники отмечают здесь рост местных растений."},
 shrine:{industry:"Памятники и предания",story:"Путешественники останавливаются здесь ради тишины и памяти о старых преданиях."},
 pass:{industry:"Горные тропы",story:"Перевал соединяет окрестные долины. Погода определяет, каким запомнится это место."},
 landmark:{industry:"Памятные места",story:"Это место служит ориентиром в рассказах путешественников и местных жителей."}
};
const hash=s=>[...s].reduce((n,c)=>Math.imul(n^c.charCodeAt(0),16777619)>>>0,2166136261);
const first=["Арен","Бренна","Велмар","Далия","Эрвин","Ильвена","Йорен","Калена","Лорик","Мирена","Норрик","Орлина","Ральден","Селина","Талвин","Элвина"];
const surnames=["Тихий Очаг","Северный Лист","Речной Камень","Светлый Лен","Горная Тропа","Серебряный Ручей","Ясная Звезда","Лунная Ветвь","Старый Вереск"];
// The second atlas wave uses original schematic content. Only selected working
// settlements receive residents; abandoned mines and remote camps remain uninhabited.
const marketPlaces=new Set(["merryfair-farm","salvius-farm","angas-mill","sanuarach-mine","goldenrock-mine","rockwallow-mine","steamscorch-mine","fenns-gulch-mine","dushnikh-mine"]);
const stories={
 "raldbthar":"В механических галереях сохранились следы работы двемерских мастеров. Старые механизмы давно замерли.",
 "irkngthand":"Путники рассказывают о затерянных галереях и каменных залах под горой.",
 "arkngthamz":"В развалинах слышны отголоски старых механизмов. Исследователи оставили записи о резонансе камня.",
 "castle-volkihar":"Над холодным морем возвышаются древние стены. Внешний зал хранит следы долгой истории замка.",
 "lost-valkygg":"Каменные проходы напоминают о древних нордских строителях.",
 "dimhollow-crypt":"В старой крипте сохранились загадочные надписи и закрытые каменные двери.",
 "fort-greenwall":"Каменные стены возвышаются над дорогами Рифта. В старых палатах остались следы прежних гарнизонов.",
 "sleeping-tree-camp":"Диковинное дерево стало ориентиром для путников. Необычная местность привлекает внимание травников.",
 "goldenhills-plantation":"На покинутой плантации сохранились хозяйственные записи. Постоянных жителей пока нет.",
 "icewater-jetty":"Холодные воды и туман скрывают берег. Здесь можно изучить старые путевые отметки."
};
function profileFor(p){
 const base={...profiles[p.id==="castle-volkihar"?"fort":p.type]};
 if(p.atlasWave===2){
  if(marketPlaces.has(p.id)){base.roles=[...base.roles.slice(0,3),"merchant",...atlasExtraRoles(p.id)];base.localMarket=true;}
  else delete base.roles;
  if(stories[p.id])base.story=stories[p.id];
  if(p.exteriorOnly){delete base.room;delete base.record;delete base.books;}
 }
 return Object.freeze({...base,id:p.id,place:p,variant:hash(p.id)%3});
}
export const developedLocations=Object.freeze(sites.filter(p=>p.expanded).map(profileFor));
const byId=new Map(developedLocations.map(p=>[p.id,p]));
export const localProfile=id=>byId.get(id)||null;
export const inhabitedLocations=developedLocations.filter(p=>p.roles);
export const localResidents=inhabitedLocations.flatMap((p,i)=>p.roles.map((role,j)=>({id:p.id+"-local-"+(j+1),place:p.id,role,name:first[(i*3+j)%first.length]+" "+surnames[(i+j*2)%surnames.length]+" из "+p.place.name,generated:true,localResident:true,sex:(i+j)%2,workplace:p.industry,bio:"Живёт в окрестностях места «"+p.place.name+"». Занимается местным хозяйством.",topic:p.story,...(atlasResidentProfiles[p.id+"-local-"+(j+1)]||{})})));
export const localRooms=developedLocations.filter(p=>p.room);
export function localRecordText(p){return p.place.name+" — "+p.story;}
