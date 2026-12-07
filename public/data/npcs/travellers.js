// Original itinerant residents; waypoints are approximate map anchors.
const rows=[
 ["whiterun","Эйрик",["labyrinthian","morthal"],"Посещение знакомых"],
 ["solitude","Маренна",["dragonbridge","morthal"],"Деловая встреча"],
 ["markarth","Торвальд",["rorikstead","fortgreymoor","whiterun"],"Поездка на рынок"],
 ["morthal","Сольвейг",["dragonbridge","solitude"],"Посещение знакомых"],
 ["dawnstar","Бриньяр",["stonehills","morthal"],"Поездка за припасами"],
 ["winterhold","Астридия",["saarthal","azurashrine","windhelm"],"Обмен книгами"],
 ["windhelm","Рольфен",["kynesgrove","shorsstone","riften"],"Поездка на рынок"],
 ["riften","Элина",["ivarstead","riverwood","whiterun"],"Посещение знакомых"],
 ["falkreath","Норвен",["riverwood","whiterun"],"Деловая встреча"],
 ["riverwood","Хельвар",["whiterun"],"Поездка за припасами"],
 ["rorikstead","Свенна",["fortgreymoor","whiterun"],"Поездка на рынок"],
 ["ivarstead","Мирель",["shorsstone","riften"],"Поездка на рынок"],
 ["dragonbridge","Кальвен",["solitude"],"Посещение знакомых"],
 ["karthwasten","Бьорна",["markarth"],"Деловая встреча"],
 ["shorsstone","Хальден",["riften"],"Поездка за припасами"],
 ["darkwater","Ториль",["fortamol","windhelm"],"Посещение знакомых"],
 ["kynesgrove","Ингвар",["windhelm"],"Поездка на рынок"],
 ["stonehills","Лейна",["morthal"],"Поездка за припасами"]
];
export const travellerProfiles=Object.freeze(rows.map(([place,name,via,purpose],index)=>Object.freeze({place,name,route:Object.freeze([place,...via]),purpose,index,mode:[0,1,3,5,7,8,12,13,15].includes(index)?"wilderness":"road"})));
