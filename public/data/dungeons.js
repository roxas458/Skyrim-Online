// Original schematic adventure layouts inspired by existing map locations.
import {site} from "../locations.js";
import {chestBonus} from "../item-distribution.js";
const rows=[
 ["bleakfalls","nord",["Входные залы","Залы древних рун","Святилище"],"garnet"],
 ["ustengrav","nord",["Верхняя гробница","Глубины Устенгрева","Зал памятника"],"amethyst"],
 ["saarthal","nord",["Раскопки","Древние коридоры","Зал печати"],"sapphire"],
 ["labyrinthian","nord",["Преддверие","Лабиринт","Зал знаний"],"emerald"],
 ["volunruud","nord",["Входная гробница","Залы предков","Зал наследия"],"ruby"],
 ["avanch nzel".replaceAll(" ",""),"dwemer",["Входной комплекс","Механические галереи","Хранилище"],"dwarvenIngot"],
 ["mzulft","dwemer",["Верхние галереи","Мастерские","Зал обсерватории"],"dwarvenIngot"],
 ["bloatedmans","cave",["Лесной грот","Подземный ручей","Скрытая роща"],"blueFlower"],
 ["brokenfang","cave",["Каменный вход","Извилистая галерея","Тайная ниша"],"amethyst"],
 ["shadowgreen","cave",["Зелёный грот","Глубокая пещера","Зал кристаллов"],"sapphire"],
 ["raldbthar","dwemer",["Входные галереи","Зал механизмов","Старинная мастерская"],"dwarvenIngot"],
 ["irkngthand","dwemer",["Каменные ворота","Подземные галереи","Сокрытое хранилище"],"flawlessSapphire"],
 ["arkngthamz","dwemer",["Зал резонанса","Механические переходы","Хранилище мастеров"],"greaterSoulGem"],
 ["lost-valkygg","nord",["Каменный вход","Залы предков","Зал наследия"],"garnetRing"],
 ["dimhollow-crypt","nord",["Преддверие крипты","Древние коридоры","Запечатанная палата"],"ruby"],
 ["forsaken-cave","cave",["Ледяной вход","Каменные туннели","Забытая галерея"],"sapphire"],
 ["castle-volkihar","nord",["Внешние палаты","Старые коридоры","Старинный архив"],"emerald"],
 ["fort-greenwall","nord",["Каменный двор","Подземные палаты","Склад гарнизона"],"silverIngot"]
];
export const runeNames=Object.freeze({sun:"Солнце",moon:"Луна",star:"Звезда"});
export const runeSymbols=Object.freeze({sun:"☼",moon:"☾",star:"✧"});
const patterns=[["sun","moon","star"],["moon","star","sun"],["star","sun","moon"],["sun","star","moon"],["star","moon","sun"],["moon","sun","star"]];
const obj=(id,name,type,x,y,w,h,action)=>Object.freeze({id,name,type,x,y,w,h,action});
export const dungeons=Object.freeze(rows.map(([id,theme,names,treasure],index)=>Object.freeze({
 id,theme,name:site(id).name,treasure,floors:Object.freeze(names.map((name,floor)=>{
 const runes=patterns[(index+floor*2)%patterns.length],flip=(index+floor)%2;
 const objects=[
 obj(floor===0?"exit":"up",floor===0?"Выход наружу":"На предыдущий уровень","door",50,95,12,5,floor===0?"exit":"dungeon-up"),
 obj("tablet","Каменная надпись","tablet",flip?77:23,73,12,10,"dungeon-clue"),
 ...["sun","moon","star"].map((r,i)=>obj("rune-"+r,runeNames[r],"rune",18+i*32,42,10,10,"dungeon-rune:"+r)),
 obj("chest",floor===2?"Главный сундук":"Сундук","chest",flip?22:78,16,12,10,"dungeon-chest"),
 obj("pillar-a","Каменная колонна","pillar",flip?35:65,64,10,16,"dungeon-inspect"),
 obj("pillar-b","Каменная колонна","pillar",flip?65:35,25,10,15,"dungeon-inspect"),
 ...(floor<2?[obj("down","На следующий уровень","gate",50,8,16,6,"dungeon-down")]:[obj("altar","Древний памятник","altar",50,8,16,6,"dungeon-inspect")])
 ];
 return Object.freeze({id:"dungeon:"+id+":"+floor,place:id,kind:"dungeon",theme,dungeon:id,floor,name,door:{x:site(id).x,y:site(id).y},objects:Object.freeze(objects),runes:Object.freeze(runes),reward:Object.freeze({gold:12+floor*9,xp:6+floor*4,items:Object.freeze({[floor===2?treasure:"goldIngot"]:1,[chestBonus(theme,id,floor)]:1})})});
 }))}
)));
export const dungeonById=id=>dungeons.find(d=>d.id===id);
export const dungeonRooms=Object.freeze(dungeons.flatMap(d=>d.floors));
export const dungeonRoomById=id=>dungeonRooms.find(r=>r.id===id);
export function dungeonProgress(h,r){
 const v=h?.dungeonProgress?.[r.id]||{};
 return {step:Number.isInteger(v.step)?Math.max(0,Math.min(3,v.step)):0,solved:v.solved===true,claimed:v.claimed===true,read:v.read===true};
}
export function dungeonSummary(h,d){
 return {solved:d.floors.filter(r=>dungeonProgress(h,r).solved).length,claimed:d.floors.filter(r=>dungeonProgress(h,r).claimed).length,complete:d.floors.every(r=>dungeonProgress(h,r).claimed)};
}
