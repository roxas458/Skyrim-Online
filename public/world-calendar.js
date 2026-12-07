// One fictional Tamriel day equals 24 real minutes; existing clock stays unchanged.
export const WORLD_HOUR=60000,WORLD_DAY=24*WORLD_HOUR;
export const CALENDAR_EPOCH=Math.floor(Date.UTC(2026,11,1)/WORLD_DAY);
export const months=Object.freeze(["Утренняя звезда","Восход солнца","Первое зерно","Рука дождя","Второе зерно","Середина года","Высокое солнце","Последнее зерно","Огонь очага","Начало морозов","Закат солнца","Вечерняя звезда"]);
export const weekdays=Object.freeze(["Морндас","Тирдас","Миддас","Турдас","Фредас","Лордас","Сандас"]);
const mod=(n,m)=>((n%m)+m)%m;
export function calendarAt(now){
 const absoluteDay=Math.floor(now/WORLD_DAY),elapsed=absoluteDay-CALENDAR_EPOCH,year=201+Math.floor(elapsed/360),dayOfYear=mod(elapsed,360),month=Math.floor(dayOfYear/30),day=dayOfYear%30+1,hour=mod(Math.floor(now/WORLD_HOUR),24);
 const seasonId=month<2||month===11?"winter":month<5?"spring":month<8?"summer":"autumn";
 const season={winter:"Зима",spring:"Весна",summer:"Лето",autumn:"Осень"}[seasonId];
 return {absoluteDay,year,month,monthName:months[month],day,weekday:weekdays[mod(elapsed,7)],hour,seasonId,season,dayOfYear,date:day+" "+months[month]+", 4Э "+year};
}
