import {cities,city,worldPosition,walkingSeconds,formatTravel,currentLocation,location} from "../world.js";
import {sites,site,siteTypes} from "../locations.js";
import {courts} from "../lore.js";
import {icon} from "../icons.js";
import {npcsAt} from "../npcs.js";
import {planRoadTrip,roadSeconds,carriageStops} from "../roads.js";
import {routeDetails} from "./road-view.js";
export function createMapView({$,h,now,getSelected,getState,esc,btn,note,atCity,syncLocationPanel,tick}){
function renderMap() {
  const selected=getSelected(),state=getState();
  const psite=site(selected);
  const c = city(selected)||city(psite?.hold)||city("whiterun"),
    hero = h();
  $("#pins").innerHTML = cities
    .map((p) => {
      const n = state.visitors.filter(
        (v) => v.place === p.id && !v.journey && v.atCity !== false,
      ).length;
      return (
        '<button class="pin ' +
        (p.id === selected ? "active" : "") +
        '" style="left:' +
        p.x +
        "%;top:" +
        p.y +
        '%" aria-pressed="' +
        (p.id === selected) +
        '" aria-label="' +
        esc(p.name) +
        '" data-city="' +
        p.id +
        '">' +
        icon(p.sigil) +
        "<span>" +
        p.name +
        "</span>" +
        (n ? "<em>" + n + "</em>" : "") +
        "</button>"
      );
    })
    .join("") + sitePins(hero);
  const current = atCity(hero)?.id === c.id,
    trip = hero?.journey;
  const action = !hero
    ? "Создать персонажа"
    : trip
      ? "Изменить маршрут"
      : current
        ? "Исследовать город"
        : "Отправиться в путь";
  $("#location").innerHTML =
    '<div class="scene"><img src="/art/' +
    c.id +
    '.webp" alt="Пейзаж города ' +
    c.name +
    '"><span class="scene-label">' +
    icon("pin", 14) +
    ' Выбранная локация</span></div><div class="locbody"><div class="kicker">' +
    esc(c.kind) +
    "</div><h2>" +
    esc(c.name) +
    '</h2><p class="desc">' +
    esc(c.desc) +
    '</p><div class="metalrule"></div><div class="datarow"><span>Владение</span><b>' +
    esc(c.hold.replace("Владение ", "")) +
    '</b></div><div class="datarow"><span>Ярл</span><b>' + esc(courts[c.id].jarl) + '</b></div><div class="datarow"><span>' +
    (hero && !current ? "Время пути" : "Житель города") +
    "</span><b>" +
    (hero && !current
      ? formatTravel(roadSeconds(planRoadTrip(worldPosition(hero,now()),c).length,hero.race))
      : esc(c.npc) + " · " + esc(c.role)) +
    "</b></div>" +
    (hero&&!current?routeDetails(worldPosition(hero,now()),c,hero.race,esc):"") + (current&&carriageStops.includes(c.id)?btn("Извозчик","carriage-menu"):"") +
    (trip ? '<p class="route-status" data-timer></p>' : "") +
    '<button class="btn" data-do="enter" ' +
    "" +
    ">" +
    icon(!hero ? "profile" : current ? "compass" : "boot", 18) +
    action +
    "</button></div>";
  if(psite)renderSitePanel(psite,hero);
  const population=npcsAt(selected).length;
  if(population)$("#location .locbody").insertAdjacentHTML("beforeend",'<div class="dlg-actions">'+btn("Жители на карте · "+population,"npc-focus:"+selected,"outline","profile")+btn("Жизнь поселения","settlement:"+selected)+btn("Здания","buildings:"+selected)+"</div>");
  $("#location").insertAdjacentHTML("afterbegin",'<button class="panel-close" data-do="close-location" aria-label="Закрыть сведения">×</button>');
  syncLocationPanel();
  const quest = hero?.quest ? city(hero.quest) : c;
  $("#notes-list").innerHTML =
    note(
      quest.quest,
      hero?.quest
        ? "Цель · " + city(quest.to).name
        : "Поручение · " + quest.name,
      "quest",
      "feather",
    ) +
    note("Городские контракты", (hero ? city(hero.place).name : "Вайтран") + " · Ежедневные поставки", "contract-board", "coin") +
    note("Атлас открытий", (hero?.discovered||[]).length+" / "+sites.length+" новых мест", "world-directory", "compass") +
    note("Городские слухи", c.name + " · " + c.npc, "rumor", "book") +
    note("У походного костра", "Путешественники и разговоры", "chat", "chat");
  tick();
}
function sitePins(hero){
 const selected=getSelected();
 const filter=$("#site-filter").value;
 return sites.filter(p=>filter==="all"||p.id===selected||p.type===filter||(filter==="discovered"&&(hero?.discovered||[]).includes(p.id))).map(p=>{
 const known=(hero?.discovered||[]).includes(p.id);
 return '<button class="site-pin '+p.type+(known?' known':'')+(selected===p.id?' active':'')+'" style="left:'+p.x+'%;top:'+p.y+'%" data-city="'+p.id+'" aria-label="'+esc(p.name)+'" title="'+esc(p.name)+'"><i aria-hidden="true">'+siteTypes[p.type].symbol+'</i><span>'+esc(p.name)+'</span></button>';
 }).join("");
}
function renderSitePanel(p,hero){
 const at=currentLocation(hero)?.id===p.id,known=(hero?.discovered||[]).includes(p.id);
 $("#location").innerHTML='<div class="site-scene '+p.type+'"><span>'+siteTypes[p.type].symbol+'</span><small>'+esc(siteTypes[p.type].name)+'</small></div><div class="locbody"><div class="kicker">'+(known?"Открыто":"Место для исследования")+'</div><h2>'+esc(p.name)+'</h2><p class="desc">'+esc(p.desc)+'</p><div class="datarow"><span>Владение</span><b>'+esc(city(p.hold).hold)+'</b></div><div class="datarow"><span>Путь</span><b>'+(hero?at?"На месте":formatTravel(roadSeconds(planRoadTrip(worldPosition(hero,now()),p).length,hero.race)):"—")+'</b></div>'+(hero&&!at?routeDetails(worldPosition(hero,now()),p,hero.race,esc):"")+'<div class="dlg-actions">'+btn(!hero?"Создать персонажа":at?"Исследовать локацию":"Отправиться в путь","enter","btn","compass")+'</div></div>';
}
function directoryBody(query=""){
 const hero=h(),q=query.trim().toLocaleLowerCase("ru");
 const matches=[...cities.map(c=>({...c,type:"capital"})),...sites].filter(p=>p.name.toLocaleLowerCase("ru").includes(q));
 return matches.length?matches.map(p=>'<button class="directory-row" data-do="locate:'+p.id+'"><i>'+(p.type==="capital"?"♜":siteTypes[p.type].symbol)+'</i><span><b>'+esc(p.name)+'</b><small>'+esc(p.type==="capital"?"Столица владения":siteTypes[p.type].name)+'</small></span><small>'+((p.type==="capital"?hero?.visited:hero?.discovered)?.includes(p.id)?"Открыто":"")+'</small></button>').join(""):"<p>Ничего не найдено.</p>";
}

return {renderMap,directoryBody};
}
