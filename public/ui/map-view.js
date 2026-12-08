import {siteEcology} from "../data/location-ecology.js";
import {species} from "../data/wildlife.js";
import {localProfile} from "../location-development.js";
import {holdControl} from "../civil-war.js";
import {actingCourt} from "../war-campaign.js";
import {warPlace} from "../war-presence.js";
import {presencePanel} from "./war-presence-view.js";
import {warHoldMarkup} from "./civil-war-view.js";
import {buildingsAt} from "../interiors.js";
import {atlasMatches} from "../atlas-detail.js";
import {cities,city,worldPosition,walkingSeconds,formatTravel,currentLocation,location} from "../world.js";
import {sites,site,siteTypes} from "../locations.js";
import {courts} from "../lore.js";
import {icon} from "../icons.js";
import {npcsAt} from "../npcs.js";
import {planRoadTrip,roadSeconds,carriageStops} from "../roads.js";
import {routeDetails} from "./road-view.js";
export function createMapView({$,h,now,getSelected,getState,esc,btn,note,atCity,syncLocationPanel,tick,onPins=()=>{}}){
let previousPins=null,previousSelection=null;
function renderMap() {
  const selected=getSelected(),state=getState();
  const psite=site(selected);
  const c = city(selected)||city(psite?.hold)||city("whiterun"),
    hero = h();
  const pinsMarkup = cities
    .map((p) => {
      const n = state.visitors.filter(
        (v) => v.place === p.id && !v.journey && v.atCity !== false,
      ).length;
      return (
        '<button class="pin ' +
        (p.id === selected ? "active" : "") + (state.civilWar?.holds?.[p.id]?" war-"+holdControl(state.civilWar.holds[p.id].score):"") +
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
    .join("") + sitePins(hero,state.civilWar);
  if(pinsMarkup!==previousPins){$("#pins").innerHTML=pinsMarkup;previousPins=pinsMarkup;onPins();}
  const panel=$("#location"),oldScroll=selected===previousSelection?panel.scrollTop:0,oldFocus=panel.contains(document.activeElement)?document.activeElement?.dataset.do:null;
  const current = atCity(hero)?.id === c.id,
    trip = hero?.journey;
  const origin=hero?worldPosition(hero,now()):null,planned=hero&&!current&&!psite?planRoadTrip(origin,c):null;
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
    '</b></div><div class="datarow"><span>Ярл</span><b>' + esc(actingCourt(state.civilWar,c.id).jarl) + '</b></div><div class="datarow"><span>' +
    (hero && !current ? "Время пути" : "Житель города") +
    "</span><b>" +
    (hero && !current
      ? planned?formatTravel(roadSeconds(planned.length,hero.race)):"—"
      : esc(c.npc) + " · " + esc(c.role)) +
    "</b></div>" +
    (planned?routeDetails(origin,c,hero.race,esc,planned):"") + (current&&carriageStops.includes(c.id)?btn("Извозчик","carriage-menu"):"") +
    (trip ? '<p class="route-status" data-timer></p>' : "") +
    '<button class="btn" data-do="enter" ' +
    "" +
    ">" +
    icon(!hero ? "profile" : current ? "compass" : "boot", 18) +
    action +
    "</button></div>";
  if(psite){renderSitePanel(psite,hero);const ecology=siteEcology(psite.id);if(ecology)$("#location .locbody").insertAdjacentHTML("beforeend",'<div class="datarow"><span>Природная зона</span><b>'+esc(ecology.biome)+'</b></div><p class="subtle">'+esc(ecology.detail)+'</p><p class="subtle">'+esc([...new Set(ecology.members)].map(id=>species.find(s=>s.id===id)?.name||id).join(" · "))+'</p>'+btn("Живность окрестностей","wildlife-habitat:site-habitat-"+psite.id));if(localProfile(psite.id))$("#location .locbody").insertAdjacentHTML("beforeend",'<div class="dlg-actions">'+btn("Сведения о месте","site-info:"+psite.id)+(buildingsAt(psite.id).length?btn("Помещения","buildings:"+psite.id):"")+'</div>');}
  if(state.civilWar?.holds?.[c.id])$("#location .locbody").insertAdjacentHTML("beforeend",warHoldMarkup(state.civilWar,c.id,esc,btn));
  if(warPlace(state.civilWar,selected))$("#location .locbody").insertAdjacentHTML("beforeend",presencePanel(state.civilWar,selected,esc,btn));
  const population=npcsAt(selected).length;
  if(population)$("#location .locbody").insertAdjacentHTML("beforeend",'<div class="dlg-actions">'+btn("Жители на карте · "+population,"npc-focus:"+selected,"outline","profile")+btn("Жизнь поселения","settlement:"+selected)+btn("Здания","buildings:"+selected)+(city(selected)?btn("История владения","lore-region:"+selected):"")+"</div>");
  $("#location").insertAdjacentHTML("afterbegin",'<button class="panel-close" data-do="close-location" aria-label="Закрыть сведения">×</button>');
  previousSelection=selected;panel.scrollTop=oldScroll;if(oldFocus)[...panel.querySelectorAll("[data-do]")].find(b=>b.dataset.do===oldFocus)?.focus({preventScroll:true});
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
    note("Городские контракты", (hero ? location(hero.place)?.name||"В пути" : "Вайтран") + " · Ежедневные поставки", "contract-board", "coin") +
    note("Атлас открытий", (hero?.discovered||[]).length+" / "+sites.length+" новых мест", "world-directory", "compass") +
    note("Городские слухи", c.name + " · " + c.npc, "rumor", "book") +
    note("У походного костра", "Путешественники и разговоры", "chat", "chat");
  tick();
}
function sitePins(hero,war){
 const selected=getSelected();
 const filter=$("#site-filter").value,hold=$("#hold-filter").value;
 const matches=new Set(atlasMatches("",filter,hold,hero?.discovered||[],hero?.visited||[]).map(p=>p.id));
 return sites.filter(p=>p.id===selected||matches.has(p.id)).map(p=>{
 const known=(hero?.discovered||[]).includes(p.id),presence=warPlace(war,p.id);
 return '<button class="site-pin '+p.type+(presence?' war-site war-'+presence.side:'')+(known?' known':'')+(selected===p.id?' active':'')+'" style="left:'+p.x+'%;top:'+p.y+'%" data-city="'+p.id+'" aria-label="'+esc(p.name)+'" title="'+esc(p.name)+'"><i aria-hidden="true">'+siteTypes[p.type].symbol+'</i><span>'+esc(p.name)+'</span></button>';
 }).join("");
}
function coordinateNote(p){return p.coordinateStatus==="source"?"Координаты сверены с атласом UESP":p.coordinateStatus==="fan"?"Авторская локация · положение условное":"Координаты требуют проверки";}
function renderSitePanel(p,hero){
 const at=currentLocation(hero)?.id===p.id,known=(hero?.discovered||[]).includes(p.id),from=hero?worldPosition(hero,now()):null,planned=hero&&!at?planRoadTrip(from,p):null;
 $("#location").innerHTML='<div class="site-scene '+p.type+'"><span>'+siteTypes[p.type].symbol+'</span><small>'+esc(siteTypes[p.type].name)+'</small></div><div class="locbody"><div class="kicker">'+(known?"Открыто":"Место для исследования")+'</div><h2>'+esc(p.name)+'</h2><p class="desc">'+esc(p.desc)+'</p><p class="subtle">'+esc(coordinateNote(p))+(p.exteriorOnly?" · Внешняя территория":"")+'</p><div class="datarow"><span>Владение</span><b>'+esc(city(p.hold).hold)+'</b></div><div class="datarow"><span>Путь</span><b>'+(hero?at?"На месте":planned?formatTravel(roadSeconds(planned.length,hero.race)):"—":"—")+'</b></div>'+(planned?routeDetails(from,p,hero.race,esc,planned):"")+'<div class="dlg-actions">'+btn(!hero?"Создать персонажа":at?"Исследовать локацию":"Отправиться в путь","enter","btn","compass")+'</div></div>';
}
function directoryBody(query=""){
 const hero=h(),q=query.trim().toLocaleLowerCase("ru");
 const matches=atlasMatches(q,$("#directory-type")?.value||"all",$("#directory-hold")?.value||"all",hero?.discovered||[],hero?.visited||[]);
 return matches.length?matches.map(p=>'<button class="directory-row" data-do="locate:'+p.id+'"><i>'+(p.type==="capital"?"♜":siteTypes[p.type].symbol)+'</i><span><b>'+esc(p.name)+'</b><small>'+esc((p.type==="capital"?"Столица владения":siteTypes[p.type].name)+" · "+(city(p.hold)?.hold||"")+(p.coordinateStatus==="fan"?" · Авторское место":p.coordinateStatus==="unverified"?" · Координаты не проверены":""))+'</small></span><small>'+((p.type==="capital"?hero?.visited:hero?.discovered)?.includes(p.id)?"Открыто":"")+'</small></button>').join(""):"<p>Ничего не найдено.</p>";
}

return {renderMap,directoryBody};
}
