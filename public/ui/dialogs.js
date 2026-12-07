import {dungeonById} from "../dungeons.js";
import {provincePanel} from "./province-view.js";
import {provinceCondition} from "../provinces.js";
import {actingCourt} from "../war-campaign.js";
import {WAR_SIDES} from "../civil-war.js";
import {city,races,goods,reward,cityContract,contractDay,holdReputation,reputationTitle,factions,messages,currentLocation} from "../world.js";
import {npcsAt} from "../npcs.js";
import {localEventsPanel} from "./event-view.js";
import {furnishingsPanel} from "./development-view.js";
import {carriageStops} from "../roads.js";
import {homeDecorPanel} from "./housing-view.js";
import {localProfile} from "../location-development.js";
import {interiorRoom,buildingsAt} from "../interiors.js";
import {shopHours} from "../economy.js";
import {hoursText} from "./settlement-view.js";
import {sites,site,siteTypes,guardianNames,siteCooldown} from "../locations.js";
import {courts,recipes,thaneThreshold} from "../lore.js";
import {skillName,skillValue} from "../character.js";
import {inns,homes,trainers,availableTraining,trainingPrice,availableCount,shops,itemName} from "../settlements.js";
export function renderDialog(key,ctx) {
  const {hero,selected,shell,esc,btn,show,notify,now,atCity,chatScope,chatBody,updateChat,raceDetails,raceGallery,directoryBody,activeShop,marketCategory,marketSearch,marketQuantity,marketItems,civilWar}=ctx;
  const c = city(selected)||city(site(selected)?.hold)||city("whiterun"),
    local = city(hero?.place)||c,
    quest = city(hero?.quest);
  if (key === "register" || key === "login") {
    const register = key === "register";
    shell(
      register ? "Создание персонажа" : "Возвращение в Скайрим",
      '<form id="account-form"><label>Имя героя<input name="name" autocomplete="username" required minlength="2" maxlength="24" placeholder="Например, Рунар"></label>' +
        (register
          ? '<label>Народ<select name="race">' +
            races
              .map(
                (r, i) =>
                  '<option value="' + i + '">' + esc(r[0]) + "</option>",
              )
              .join("") +
            '</select></label><div id="race-info">' +
            raceDetails(0) +
            "</div>" + raceGallery(0)
          : "") +
        '<label>Пароль<input type="password" name="password" minlength="10" maxlength="128" required autocomplete="' +
        (register ? "new-password" : "current-password") +
        '" placeholder="От 10 символов"></label><button class="btn">' +
        (register ? "Начать путешествие" : "Войти в игру") +
        '</button></form><div class="dlg-actions">' +
        btn(
          register ? "Уже есть герой? Войти" : "Создать нового героя",
          register ? "login" : "register",
          "link",
        ) +
        "</div>",
      "Персонаж",
    );
  } else if(key==="world-directory"){
    shell("Атлас Скайрима",'<p>Открыто новых мест: '+(hero?.discovered||[]).length+' / '+sites.length+'</p><label>Поиск локации<input id="directory-search" type="search" placeholder="Название, тип или владение"></label><div class="atlas-directory-filters"><label>Владение<select id="directory-hold"><option value="all">Все владения</option><option value="whiterun">Вайтран</option><option value="solitude">Хаафингар</option><option value="markarth">Предел</option><option value="morthal">Хьялмарк</option><option value="dawnstar">Белый Берег</option><option value="winterhold">Винтерхолд</option><option value="windhelm">Истмарк</option><option value="riften">Рифт</option><option value="falkreath">Фолкрит</option></select></label><label>Категория<select id="directory-type"><option value="all">Все места</option><option value="village">Поселения</option><option value="farm">Фермы</option><option value="mill">Мельницы и мастерские</option><option value="fort">Крепости</option><option value="tower">Башни</option><option value="stronghold">Укреплённые поселения</option><option value="ruin">Руины</option><option value="mine">Шахты</option><option value="cave">Пещеры</option><option value="shrine">Святилища и камни</option><option value="camp">Лагеря и привалы</option><option value="pass">Перевалы</option><option value="grove">Рощи</option><option value="dock">Пристани</option><option value="landmark">Достопримечательности</option><option value="stone">Камни-хранители</option><option value="discovered">Открытые</option><option value="none">Только столицы</option></select></label></div><div id="directory-results">'+directoryBody()+'</div>',"Исследование мира");
  } else if(key==="world-site"){
    const p=site(currentLocation(hero)?.id);if(!p)return notify("Сначала доберись до локации.",true);
    let body='<p>'+esc(p.desc)+'</p>';
    if(p.type==="stone")body+='<h3>Благословение</h3><p>Один активный камень. Каждые пять повышений навыков выбранной группы дают одно дополнительное повышение в браузерной версии.</p><div class="dlg-actions">'+Object.entries(guardianNames).map(([id,name])=>btn(name+(hero.guardian===id?" · активен":""),"guardian:"+id,hero.guardian===id?"btn":"outline")).join("")+'</div>';
    else if(p.resource){const elapsed=now()-(hero.siteWork?.[p.id]??-Infinity);body+='<div class="row"><span>Ресурс</span><b>'+esc(itemName(p.resource))+'</b></div><p>Расход 10 выносливости · повторный сбор через 60 сек.</p><div class="dlg-actions">'+(elapsed>=siteCooldown?btn(siteTypes[p.type].action,"site-work","btn"):"<p>Ресурс восстанавливается. Открой окно позже.</p>")+'</div>';}
    else body+='<p>Можно исследовать внешний участок локации.</p><div class="dlg-actions">'+((hero.surveyed||[]).includes(p.id)?"<p>Место уже исследовано.</p>":btn(siteTypes[p.type].action,"site-survey","btn"))+'</div>';
    body+=btn("Противники поблизости","enemy-site:"+p.id);
    if(dungeonById(p.id))body+='<div class="dlg-actions">'+btn("Войти в подземелье","dungeon-enter:"+p.id,"btn")+btn("Подробнее","dungeon-info:"+p.id)+'</div>';
    if(localProfile(p.id))body+='<div class="dlg-actions">'+btn("Сведения о месте","site-info:"+p.id)+(buildingsAt(p.id).length?btn("Войти в помещение","buildings:"+p.id,"btn"):"")+'</div>';
    if(npcsAt(p.id).length)body+='<div class="dlg-actions">'+btn("Войти в здания","buildings:"+p.id)+btn("Жители поселения","npc-list","btn")+btn("Жизнь поселения","settlement:"+p.id)+"</div>";
    shell(p.name,body,siteTypes[p.type].name);
  } else if (key === "city") {
    shell(
      local.name,
      "<p>" +
        esc(local.desc) +
        '</p><div class="dlg-actions">' +
        btn("Войти в здания","buildings:"+local.id,"btn","compass") +
        btn("Жизнь города","settlement:"+local.id,"btn","compass") +
        btn("Жители города · "+npcsAt(local.id).length, "npc-list", "outline", "chat") +
        btn("Городское поручение · " + local.npc, "npc:" + local.id + "-resident", "outline", "chat") +
        btn("Торговцы и магазины", "market", "outline", "coin") +
        btn(inns[local.id][0], "inn", "outline", "moon") +
        (carriageStops.includes(local.id)?btn("Извозчик","carriage-menu","outline","compass"):"") +
        btn("Наставники", "trainers", "outline", "book") +
        (homes[local.id]?btn(homes[local.id].name,"housing","outline","profile"):"") +
        btn(courts[local.id].palace, "court", "outline", "profile") +
        btn("Ремесленная мастерская", "crafting", "outline", "layers") +
        btn("Доска контрактов", "contract-board", "outline", "feather") +
        btn("Собрать ресурс", "gather", "outline", "flower") +
        "</div>",
      local.kind,
    );
  } else if(key==="inn"){
    const inn=inns[local.id],hours=shopHours({id:"inn"},now());
    shell(inn[0],'<p>'+esc(inn[1])+' · '+esc(local.name)+'</p><p>Здесь можно восстановить силы и купить провизию.</p><div class="row"><span>Отдых</span><b>10 септимов</b></div><div class="dlg-actions">'+(hours.available?btn("Снять комнату","rest-inn","btn")+btn("Купить провизию","shop-inn"):"<p>Таверна закрыта · "+hoursText(hours)+"</p>")+btn("Вернуться в город","city")+'</div>'+localEventsPanel(local.id,hero,now(),esc,btn),"Таверна");
  } else if(key==="trainers"){
    shell("Наставники",'<p>На каждом уровне доступно пять платных занятий. Осталось: '+availableTraining(hero)+'</p>'+trainers[local.id].map(id=>'<div class="row"><span>'+esc(skillName(id))+' · '+skillValue(hero,id)+'</span><b>'+trainingPrice(hero,id)+' септ.</b></div><div class="dlg-actions">'+(availableTraining(hero)&&skillValue(hero,id)<75?btn("Обучиться","train-"+id):"")+'</div>').join("")+'<div class="dlg-actions">'+btn("Вернуться в город","city")+'</div>',esc(local.name));
  } else if(key==="housing"){
    const house=homes[local.id],prop=hero.properties?.[local.id];
    if(!house)return show("city");
    let body='<p>'+esc(local.name)+'</p>';
    if(!prop)body+='<div class="row"><span>Стоимость</span><b>'+house.price+' септимов</b></div><p>Для покупки нужен титул тана этого владения.</p><div class="dlg-actions">'+btn("Купить дом","house-buy","btn")+'</div>';
    else body+=homeDecorPanel(hero,local.id,now(),esc,btn)+furnishingsPanel(hero,prop,esc,btn)+'<p>Твой дом. Здесь можно отдыхать и хранить вещи.</p><div class="dlg-actions">'+btn("Отдохнуть","rest-home","btn")+'</div><h3>Личный сундук</h3>'+goods.filter(g=>availableCount(hero,g.id)||(prop.chest?.[g.id]||0)).map(g=>'<div class="row"><span>'+esc(g.name)+'</span><b>Сумка '+availableCount(hero,g.id)+' · Сундук '+(prop.chest?.[g.id]||0)+'</b></div><div class="dlg-actions">'+(availableCount(hero,g.id)?btn("Положить","deposit-"+g.id):"")+((prop.chest?.[g.id]||0)?btn("Забрать","withdraw-"+g.id):"")+'</div>').join("");
    shell(house.name,body+'<div class="dlg-actions">'+btn("Вернуться в город","city")+'</div>',"Недвижимость");
  } else if(key==="court"){
    if(!hero)return show("register");
    const province=provinceCondition(civilWar,local.id),court=actingCourt(civilWar,local.id),score=holdReputation(hero,local.id),thane=(hero.thanes||[]).includes(local.id);
    const members=[["Ярл",court.jarl],["Управитель",court.steward],["Хускарл",court.housecarl],["Придворный маг",court.mage],...court.thanes.map(name=>["Тан",name])].filter(x=>x[1]);
    shell(court.palace,'<p class="subtle">'+esc(local.hold)+' · '+esc(province?WAR_SIDES[province.control].name:court.politics)+'</p>'+provincePanel(province,local.id,esc,btn)+(court.changed?'<p class="subtle">Прежний ярл: '+esc(court.formerJarl)+'. Новый состав двора уточняется; жители на карте сохраняют исходные личности.</p>':"")+'<div class="court-roster">'+members.map(([role,name])=>'<div class="row"><span>'+esc(role)+'</span><b>'+esc(name)+'</b></div>').join("")+'</div><h3>Аудиенция у ярла</h3><p>«'+esc(court.line)+'»</p><div class="row"><span>Репутация для титула</span><b>'+score+' / '+thaneThreshold+'</b></div><div class="dlg-actions">'+(thane?'<p>Ты — тан этого владения.</p>':score>=thaneThreshold?btn("Получить титул тана","thane-claim","btn"):btn("Помочь жителям","contract-board"))+btn("Спросить о делах поселения","development:"+local.id)+btn("Вернуться в город","city")+'</div>',"Двор ярла · 4Э 201");
  } else if(key==="crafting"){
    if(!hero)return show("register");
    shell("Ремесленная мастерская",btn("Специализированные станции","craft-directory","btn")+recipes.map(recipe=>'<div class="row"><b>'+esc(recipe.name)+'</b><small>'+Object.entries(recipe.requires).map(([id,n])=>esc(goods.find(g=>g.id===id).name)+' '+(hero.inventory[id]||0)+'/'+n).join(' · ')+'</small></div><div class="dlg-actions">'+btn("Изготовить","craft-"+recipe.id)+'</div>').join("")+'<p class="subtle">Изготовлено предметов: '+(hero.crafted||0)+'</p>',"Ремесло");
  } else if (key === "contract-board") {
    if (!hero) return show("register");
    const place = city(hero.place);
    const contract = cityContract(place.id);
    const count = hero.inventory[contract.good.id] || 0;
    const complete = hero.localContracts?.[place.id]?.day === contractDay(now());
    const score = holdReputation(hero, place.id);
    shell(
      "Доска городских контрактов",
      "<p>" + esc(place.name) + " · " + esc(place.npc) +
      "</p><h3>Поставка припасов</h3><p>Местным жителям нужны ресурсы. Передай их и получи награду.</p>" +
      '<div class="row"><span>Требуется</span><b>' + esc(contract.good.name) +
      " · " + contract.quantity + '</b></div><div class="row"><span>В сумке</span><b>' +
      count + '</b></div><div class="row"><span>Награда</span><b>' +
      contract.gold + " септ. · " + contract.xp +
      ' опыта</b></div><div class="row"><span>Репутация</span><b>' +
      esc(reputationTitle(score)) + " · " + score + " (+3 за поставку)</b></div>" +
      '<div class="dlg-actions">' +
      (hero.journey ? "<p>Контракты доступны после прибытия.</p>" :
        complete ? "<p>Контракт выполнен. Новый доступен после 00:00 UTC.</p>" :
        count < contract.quantity ? btn("Посетить рынок", "market", "outline", "coin") :
        btn("Передать припасы", "contract-complete", "btn")) +
      "</div>",
      "Ежедневные поручения",
    );
  } else if (key === "talk" || key === "first-talk" || key === "rumor") {
    const p = key === "rumor" ? c : local;
    const met = hero?.talked.includes(p.id);
    shell(
      p.npc,
      "<p>«" +
        esc(
          key === "rumor"
            ? p.rumor
            : quest?.to === p.id
              ? "Вижу печать на свёртке. Это мне?"
              : met && key !== "first-talk"
                ? "И снова здравствуй, путник. Что привело тебя сегодня?"
                : p.line,
        ) +
        '»</p><div class="dlg-actions">' +
        (key !== "rumor"
          ? btn(
              quest?.to === p.id ? "Передать посылку" : "Есть ли работа?",
              quest?.to === p.id ? "deliver" : "quest",
              "btn",
            ) + btn("Что слышно в городе?", "rumor")
          : atCity(hero)?.id === p.id
            ? btn("Спросить о поручении", "quest")
            : btn("Закрыть", "close")) +
        "</div>",
      p.name + " · " + p.role,
    );
  } else if (key === "quest") {
    const p = quest || c,
      there = atCity(hero)?.id === p.id,
      atGoal = quest && atCity(hero)?.id === p.to;
    shell(
      p.quest,
      "<p>«" +
        esc(p.line) +
        '»</p><div class="row"><span>Адресат</span><b>' +
        esc(city(p.to).npc) +
        " · " +
        esc(city(p.to).name) +
        '</b></div><div class="row"><span>Награда</span><b>' +
        (25 + reward(hero?.race, "gold")) +
        " септ. · " +
        (25 + reward(hero?.race, "xp")) +
        ' опыта</b></div><div class="dlg-actions">' +
        (!hero
          ? btn("Создать персонажа", "register", "btn")
          : hero.completed.includes(p.id)
            ? "<span>Поручение выполнено.</span>"
            : atGoal
              ? btn("Передать посылку", "deliver", "btn")
              : quest
                ? btn("Показать цель", "goal", "btn")
                : there
                  ? btn("Принять поручение", "accept", "btn")
                  : btn("Показать город", "questplace", "btn")) +
        "</div>",
      p.name + " · " + p.npc,
    );
  } else if (key === "market") {
    if(!hero)return show("register");
    const room=interiorRoom(hero),options=shops(local.id).filter(s=>!room||room.kind==="shop"&&s.id==="local"||room.kind==="inn"&&s.id==="inn"),merchant=options.find(x=>x.id===activeShop)||options[0];
    if(!merchant)return notify("В этом здании нет торговой стойки.",true);
    const categories={all:"Все товары",weapons:"Оружие",equipment:"Одежда и броня",potions:"Зелья",food:"Пища",ingredients:"Ингредиенты",materials:"Материалы",books:"Книги",misc:"Прочее"};
    shell(merchant.name,'<div class="shop-tabs">'+options.map(x=>btn(x.name,"shop-"+x.id,x.id===merchant.id?"btn":"outline")).join("")+'</div><div class="market-overview"><div><small>ТОРГОВЕЦ</small><b>'+esc(merchant.seller)+'</b><span>'+esc(local.name)+'</span></div><div class="market-wallet"><small>КОШЕЛЁК</small><b>'+hero.gold+'</b><span>септимов</span></div></div><div class="market-filters"><label>Поиск<input id="market-search" type="search" value="'+esc(marketSearch)+'" placeholder="Название предмета"></label><label>Категория<select id="market-category">'+Object.entries(categories).map(([id,name])=>'<option value="'+id+'" '+(marketCategory===id?"selected":"")+'>'+name+'</option>').join("")+'</select></label><label>Количество<select id="trade-quantity">'+[1,2,5,10,20].map(n=>'<option '+(marketQuantity===n?"selected":"")+'>'+n+'</option>').join("")+'</select></label></div><div id="market-results">'+marketItems(hero,merchant,local.id)+'</div><p class="subtle">Цена за единицу. Надетые предметы защищены от продажи.</p>',"Торговля");
  } else if (key === "factions") {
    shell(
      "Вступить во фракцию",
      '<form id="faction-form"><label>Организация<select name="faction">' +
        factions.map((f) => "<option>" + esc(f) + "</option>").join("") +
        '</select></label><p class="subtle">Выбранная принадлежность сохранится в профиле героя.</p><button class="btn">Принести присягу</button></form>',
      "Фракции",
    );
  } else if (key === "chat") {
    shell(
      "У походного костра",
      '<p class="subtle" id="who"></p><div class="tabs">' +
        btn(
          "Весь мир",
          "global",
          "outline " + (chatScope === "global" ? "chosen" : ""),
        ) +
        (hero
          ? btn(
              "Мой город",
              "local",
              "outline " + (chatScope === "local" ? "chosen" : ""),
            )
          : "") +
        '</div><div class="chat-log">' +
        chatBody() +
        "</div>" +
        (hero
          ? '<form id="chat-form"><label>Реплика<select name="phrase">' +
            messages
              .map(
                (m, i) => '<option value="' + i + '">' + esc(m) + "</option>",
              )
              .join("") +
            '</select></label><button class="btn">Сказать</button></form>'
          : btn("Создать персонажа", "register", "btn")),
      "Общение",
    );
    updateChat();
  }
}
