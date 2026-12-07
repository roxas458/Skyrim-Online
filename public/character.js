import {enchantedRecovery} from "./data/crafting.js";
import {survivalRecovery} from "./survival.js";
export const skillGroups=[
 {id:"warrior",name:"Воин",skills:[["oneHanded","Одноручное оружие"],["twoHanded","Двуручное оружие"],["archery","Стрельба"],["block","Блокирование"],["smithing","Кузнечное дело"],["heavyArmor","Тяжёлая броня"]]},
 {id:"thief",name:"Вор",skills:[["alchemy","Алхимия"],["lightArmor","Лёгкая броня"],["lockpicking","Взлом"],["pickpocket","Карманная кража"],["sneak","Скрытность"],["speech","Красноречие"]]},
 {id:"mage",name:"Маг",skills:[["alteration","Изменение"],["conjuration","Колдовство"],["destruction","Разрушение"],["illusion","Иллюзия"],["restoration","Восстановление"],["enchanting","Зачарование"]]}
];
export const allSkills=skillGroups.flatMap(g=>g.skills);
export const skillName=id=>allSkills.find(x=>x[0]===id)?.[1]||id;
export const raceProfiles=[
 ["Норды происходят из северных земель. Мореплавание, саги и почитание предков занимают важное место в их культуре.","50% сопротивления холоду","Боевой клич","Временно устрашает противников.","twoHanded","block lightArmor oneHanded smithing speech"],
 ["Имперцы родом из Сиродила, центра Империи. Их традиции связаны с дипломатией, законами и торговлей.","Имперская удача: дополнительное золото в находках","Голос Императора","Временно успокаивает окружающих людей.","restoration","block destruction enchanting heavyArmor oneHanded"],
 ["Бретонцы населяют Хай Рок, известный магическими школами и соперничеством королевств.","25% сопротивления магии","Драконья кожа","Временно поглощает часть враждебной магии.","conjuration","alchemy alteration illusion restoration speech"],
 ["Редгарды происходят из Хаммерфелла, где сохраняются традиции Йокуды, морской торговли и воинских школ.","50% сопротивления ядам","Прилив адреналина","Ускоренное восстановление выносливости.","oneHanded","alteration archery block destruction smithing"],
 ["Альтмеры с островов Саммерсет хранят древние эльфийские традиции и развивают школы магии.","Дополнительные 50 единиц магии","Высокое происхождение","Ускоренное восстановление магии.","illusion","alteration conjuration destruction enchanting restoration"],
 ["Данмеры происходят из Морровинда. Их история связана с Великими домами и культом предков.","50% сопротивления огню","Гнев предков","Временно окружает героя магическим огнём.","destruction","alchemy alteration illusion lightArmor sneak"],
 ["Босмеры населяют леса Валенвуда. Их культура тесно связана с природой и Зелёным пактом.","50% сопротивления ядам и болезням","Приказ животному","Временно подчиняет животное.","archery","alchemy lightArmor lockpicking pickpocket sneak"],
 ["Орсимеры сохраняют традиции Орсиниума, крепостей, ремесла и почитания Малаката.","Особых врождённых сопротивлений в базовой игре нет","Ярость берсерка","Временно усиливает героя в бою.","heavyArmor","block enchanting oneHanded smithing twoHanded"],
 ["Каджиты происходят из Эльсвейра. Их культура связана с лунными циклами, караванами и торговлей.","Когти: бонус в безоружном бою","Ночное зрение","Улучшает видимость в темноте.","sneak","alchemy archery lockpicking oneHanded pickpocket"],
 ["Аргониане происходят из Чернотопья, где их культура связана с древними деревьями Хист.","Дыхание под водой и 50% сопротивления болезням","Кора Хиста","Ускоренное восстановление здоровья.","lockpicking","alteration lightArmor pickpocket restoration sneak"]
].map(([description,passive,power,powerDesc,major,minor])=>({description,passive,power,powerDesc,bonuses:{[major]:10,...Object.fromEntries(minor.split(" ").map(k=>[k,5]))}}));
export function createSkills(race){return Object.fromEntries(allSkills.map(([id])=>[id,15+(raceProfiles[race]?.bonuses[id]||0)]));}
export function initialVitals(race,now=0){const magic=race===4?150:100;return {health:100,maxHealth:100,magicka:magic,maxMagicka:magic,stamina:100,maxStamina:100,updatedAt:now};}
export function vitalsAt(hero,now){
 const v={...initialVitals(hero.race,now),...hero.vitals};
 const seconds=Math.max(0,(now-v.updatedAt)/1000);
 const max={health:"maxHealth",magicka:"maxMagicka",stamina:"maxStamina"};
 const active=hero.combat?.status==="active";
 const rates={health:active?0:0.5,magicka:1.5,stamina:active?1:3},recovery=survivalRecovery(hero,now);
 for(const k of Object.keys(max))v[k]=Math.min(v[max[k]],Math.max(0,v[k]+seconds*rates[k]*recovery[k]*(1+enchantedRecovery(hero,k))));
 v.updatedAt=now;return v;
}
export function skillValue(hero,id){return hero.skills?.[id]??(15+(raceProfiles[hero.race]?.bonuses[id]||0));}
export function improveSkill(hero,id,amount=1){hero.skills||=createSkills(hero.race);const group=skillGroups.find(g=>g.id===hero.guardian&&g.skills.some(([key])=>key===id));
 let bonus=0;if(group){hero.guardianProgress=(hero.guardianProgress||0)+amount;bonus=Math.floor(hero.guardianProgress/5);hero.guardianProgress%=5;}
 hero.skills[id]=Math.min(100,skillValue(hero,id)+amount+bonus);}
