// Original fantasy population profiles, not imported Skyrim encounter tables.
// Race and archetype are selected independently; non-playable species have no race index.
export const enemyTypes=Object.freeze(Object.fromEntries([
 ["bandit","Бандит","humanoid","◇",1,12,"Лагеря и заброшенные укрепления"],
 ["outlaw","Разбойник","humanoid","◇",2,14,"Заброшенные башни и пещеры"],
 ["mage","Враждебный маг","humanoid","✧",4,18,"Старинные башни и руины"],
 ["necromancer","Некромант","humanoid","✧",5,20,"Удалённые руины и пещеры"],
 ["draugr","Драугр","undead","☾",3,24,"Нордские гробницы"],
 ["falmer","Фалмер","creature","◈",5,22,"Пещеры и двемерские руины"],
 ["dwemer","Двемерский автомат","construct","⚙",6,26,"Двемерские сооружения"],
 ["spriggan","Спригган","creature","♧",5,20,"Рощи и леса"],
 ["troll","Тролль","creature","△",4,19,"Горные пещеры"],
 ["frosttroll","Морозный тролль","creature","△",8,25,"Северные горы"],
 ["spider","Морозный паук","creature","✦",2,15,"Пещеры и руины"],
 ["giant","Великан","creature","♜",12,30,"Открытые долины"],
 ["wolf","Волк","creature","◈",1,8,"Лесные и горные тропы"],
 ["vampire","Вампир","humanoid","☾",6,24,"Отдалённые руины и пещеры"],
 ["forsworn","Изгой","humanoid","◇",4,20,"Оплоты Предела"],
 ["skeleton","Скелет","undead","☾",1,12,"Древние гробницы"],
 ["bear","Медведь","creature","◈",4,18,"Лесные окрестности"],
 ["sabercat","Саблезуб","creature","◈",5,20,"Тундра и скалы"],
 ["icewraith","Ледяное привидение","creature","✧",5,18,"Северные пустоши"]
].map(([id,name,kind,symbol,min,max,habitat])=>[id,Object.freeze({id,name,kind,symbol,min,max,habitat})])));
export const ENEMY_CYCLE=30*60000;
