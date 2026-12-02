import {
  cities,
  city,
  races,
  factions,
  goods,
  level,
  messages,
  travelTime,
  climate,
  price,
  reward,
  cityContract,
  contractDay,
  holdReputation,
  reputationTitle,
  tradeQuote,
  mapSource,mapAspect,worldPosition,basePosition,nearbyCity,walkingSeconds,location,currentLocation,formatTravel,
} from "./world.js";
import { icon, emblem } from "./icons.js";
import {GAME_VERSION,DEFAULT_SETTINGS,loadSettings,saveSettings} from "./title.js";
import {inventoryCategories,inventoryItems,itemWeight,totalWeight,inventoryAction,canDiscard} from "./inventory.js";
import {itemArt} from "./item-art.js";
import {sites,site,siteTypes,guardianNames,siteCooldown} from "./locations.js";
import {courts, merchants, raceOrigins, portraitPath, recipes, thaneThreshold} from "./lore.js";
import {skillGroups,skillName,raceProfiles,skillValue,vitalsAt} from "./character.js";
import {inns,homes,slots,equipment,consumables,trainers,trainingPrice,availableTraining,levelPoints,armorRating,availableCount,shops,shopAllows,itemName} from "./settlements.js";
const $ = (s) => document.querySelector(s),
  $$ = (s) => [...document.querySelectorAll(s)];
const escapeHTML = (v) =>
  String(v ?? "").replace(
    /[&<>"']/g,
    (c) =>
      ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[
        c
      ],
  );
const esc = escapeHTML;
let state = {
    hero: null,
    visitors: [],
    chat: [],
    now: Date.now(),
    climate: climate(),
  },
  selected = "whiterun",
  page = "atlas",
  dialog = "",
  socket,
  connected = false,
  delta = 0,
  zoom = 1,
  locationOpen = false,
  menuOpen = false,
  titleOpen = true,
  titleReady = false,
  networkAfterLogin = false,
  pan = { x: 0, y: 0 },
  drag = null,
  toastTimer,
  waiting = false,
  chatScope = "global";
const now = () => Date.now() + delta;
let preferences;try{preferences=loadSettings(window.localStorage);}catch{preferences={...DEFAULT_SETTINGS};}
const atCity=hero=>hero&&!hero.journey?nearbyCity(basePosition(hero)):null;
const journeyName=j=>location(j?.to)?.name||"выбранную точку";
const terrainImage=$("#terrain > img");
terrainImage.referrerPolicy="no-referrer";
terrainImage.addEventListener("error",()=>{terrainImage.hidden=true;$("#map-warning").hidden=false;});
terrainImage.src=mapSource;
const h = () => state.hero;
const btn = (label, action, style = "outline", symbol = "") =>
  '<button class="' +
  style +
  '" data-do="' +
  action +
  '">' +
  (symbol ? icon(symbol, 17) : "") +
  esc(label) +
  "</button>";
const note = (title, desc, action, symbol) =>
  '<button class="note" data-do="' +
  action +
  '"><span class="symbol">' +
  icon(symbol, 21) +
  "</span><span><strong>" +
  esc(title) +
  "</strong><small>" +
  esc(desc) +
  "</small></span></button>";
const qname = (q) => (q ? city(q).quest : "");
$("#emblem").innerHTML = emblem;
$$("[data-icon]").forEach((i) => (i.innerHTML = icon(i.dataset.icon)));
const paths = [
  "markarth falkreath whiterun",
  "markarth morthal solitude",
  "morthal whiterun windhelm riften",
  "morthal dawnstar winterhold windhelm",
  "falkreath riften",
];
$("#routes").hidden=true;
$("#routes").innerHTML =
  '<svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">' +
  paths
    .map(
      (path) =>
        '<polyline points="' +
        path
          .split(" ")
          .map((id) => city(id).x + "," + city(id).y)
          .join(" ") +
        '" fill="none" stroke="#dac49d" stroke-width="1.5" stroke-dasharray="3 5" vector-effect="non-scaling-stroke" opacity=".54"/>',
    )
    .join("") +
  "</svg>";
function notify(msg, bad = false) {
  const t = $("#toast");
  t.textContent = msg;
  t.className = "toast visible" + (bad ? " bad" : "");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => (t.className = "toast"), 3400);
}
function choose(id) {
  selected = id;
  locationOpen=true;
  renderMap();
}
function renderMap() {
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
      ? formatTravel(walkingSeconds(worldPosition(hero, now()), c, hero.race))
      : esc(c.npc) + " · " + esc(c.role)) +
    "</b></div>" +
    (trip ? '<p class="route-status" data-timer></p>' : "") +
    '<button class="btn" data-do="enter" ' +
    "" +
    ">" +
    icon(!hero ? "profile" : current ? "compass" : "boot", 18) +
    action +
    "</button></div>";
  if(psite)renderSitePanel(psite,hero);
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
 const filter=$("#site-filter").value;
 return sites.filter(p=>filter==="all"||p.id===selected||p.type===filter||(filter==="discovered"&&(hero?.discovered||[]).includes(p.id))).map(p=>{
 const known=(hero?.discovered||[]).includes(p.id);
 return '<button class="site-pin '+p.type+(known?' known':'')+(selected===p.id?' active':'')+'" style="left:'+p.x+'%;top:'+p.y+'%" data-city="'+p.id+'" aria-label="'+esc(p.name)+'" title="'+esc(p.name)+'"><i aria-hidden="true">'+siteTypes[p.type].symbol+'</i><span>'+esc(p.name)+'</span></button>';
 }).join("");
}
function renderSitePanel(p,hero){
 const at=currentLocation(hero)?.id===p.id,known=(hero?.discovered||[]).includes(p.id);
 $("#location").innerHTML='<div class="site-scene '+p.type+'"><span>'+siteTypes[p.type].symbol+'</span><small>'+esc(siteTypes[p.type].name)+'</small></div><div class="locbody"><div class="kicker">'+(known?"Открыто":"Место для исследования")+'</div><h2>'+esc(p.name)+'</h2><p class="desc">'+esc(p.desc)+'</p><div class="datarow"><span>Владение</span><b>'+esc(city(p.hold).hold)+'</b></div><div class="datarow"><span>Путь</span><b>'+(hero?at?"На месте":formatTravel(walkingSeconds(worldPosition(hero,now()),p,hero.race)):"—")+'</b></div><div class="dlg-actions">'+btn(!hero?"Создать персонажа":at?"Исследовать локацию":"Отправиться в путь","enter","btn","compass")+'</div></div>';
}
function directoryBody(query=""){
 const hero=h(),q=query.trim().toLocaleLowerCase("ru");
 const matches=[...cities.map(c=>({...c,type:"capital"})),...sites].filter(p=>p.name.toLocaleLowerCase("ru").includes(q));
 return matches.length?matches.map(p=>'<button class="directory-row" data-do="locate:'+p.id+'"><i>'+(p.type==="capital"?"♜":siteTypes[p.type].symbol)+'</i><span><b>'+esc(p.name)+'</b><small>'+esc(p.type==="capital"?"Столица владения":siteTypes[p.type].name)+'</small></span><small>'+((p.type==="capital"?hero?.visited:hero?.discovered)?.includes(p.id)?"Открыто":"")+'</small></button>').join(""):"<p>Ничего не найдено.</p>";
}
function syncLocationPanel(){
 $("#location").hidden=!locationOpen;
 $("#toggle-location").setAttribute("aria-expanded",String(locationOpen));
}
function syncMenu(){
 $("#game-menu").hidden=!menuOpen;
 $("#menu-toggle").setAttribute("aria-expanded",String(menuOpen));
}
function titleSync(){
 const hero=h();
 $("#title-version").textContent=GAME_VERSION;
 $("#title-continue").disabled=!titleReady||!hero;
 $("#title-logout").disabled=!titleReady||!hero;
 $("#title-session").textContent=!titleReady?"Проверка сохранённого героя…":hero?"Сохранённый герой: "+hero.name+" · Ур. "+level(hero.xp):"Создай героя или войди в существующий аккаунт.";
 $("#title-connection").textContent=connected?"Мир доступен":"Нет связи с миром";
 $("#title-connection").classList.toggle("live",connected);
 const picked=$("#title-nav .chosen");if(!picked||picked.disabled){for(const b of $("#title-nav button"))b.classList.remove("chosen");(hero&&titleReady?$("#title-continue"):$('[data-do="title-new"]')).classList.add("chosen");}
}
function setTitle(open){
 titleOpen=open;document.body.classList.toggle("title-active",open);
 $("#title-screen").hidden=!open;$("main").inert=open;
 if(open){menuOpen=false;syncMenu();locationOpen=false;syncLocationPanel();titleSync();const choice=h()?$("#title-continue"):$('[data-do="title-new"]');choice.focus({preventScroll:true});}
 else{go("atlas");transform();if(h())focusPoint(worldPosition(h(),now()));}
}
function applyPreferences(){
 document.body.classList.toggle("no-title-fog",!preferences.fog);
 document.documentElement.style.setProperty("--map-brightness",String(preferences.brightness/100));
 $("#show-names").checked=preferences.labels;$("#pins").classList.toggle("nonames",!preferences.labels);
 $("#show-routes").checked=preferences.routes;$("#routes").hidden=!preferences.routes;
}
function persistPreferences(next){try{preferences=saveSettings(window.localStorage,next);}catch{preferences={...next};}applyPreferences();}
function settingsDialog(){
 shell("Настройки",'<form id="settings-form" class="title-settings-form"><h3>Изображение</h3><label class="setting-line"><span>Анимация тумана</span><input type="checkbox" name="fog" '+(preferences.fog?"checked":"")+'></label><label class="setting-line"><span>Названия локаций</span><input type="checkbox" name="labels" '+(preferences.labels?"checked":"")+'></label><label class="setting-line"><span>Торговые пути</span><input type="checkbox" name="routes" '+(preferences.routes?"checked":"")+'></label><label>Яркость карты <output id="brightness-value">'+preferences.brightness+'%</output><input name="brightness" type="range" min="70" max="130" step="5" value="'+preferences.brightness+'"></label><div class="dlg-actions"><button class="btn" type="submit">Применить</button><button type="button" class="outline" data-do="title-defaults">По умолчанию</button><button type="button" class="outline" data-do="title-fullscreen">Полный экран</button></div></form><p class="subtle">Настройки сохраняются в этом браузере. Esc — меню, M — карта, F11 — полный экран.</p>',"Skyrim Online · "+GAME_VERSION);
}
function renderHeader() {
  const cl = state.climate;
  $("#skytime").textContent =
    cl.phase + " · " + String(cl.hour).padStart(2, "0") + ":00";
  $("#skyweather").textContent = cl.weather;
  $("#skyicon").innerHTML = icon(cl.phase === "Ночь" ? "moon" : "sun", 27);
  $("#account-controls").hidden=!!h();
  titleSync();
  $("#online").classList.toggle("connected", connected);
  $("#online span:last-child").textContent = connected
    ? "В мире · " + state.visitors.length
    : "Связь с миром…";
  document.querySelectorAll("nav button").forEach((b) => {
    b.classList.toggle("current", b.dataset.nav === page);
    if (b.dataset.nav === page) b.setAttribute("aria-current", "page");
    else b.removeAttribute("aria-current");
  });
}
let activeShop="market",marketCategory="all",marketSearch="",marketQuantity=1;
function marketItems(hero,merchant,place){
 const categories={weapons:"Оружие",equipment:"Одежда и броня",potions:"Зелья",food:"Пища",ingredients:"Ингредиенты",materials:"Материалы",books:"Книги",misc:"Прочее"};
 const query=marketSearch.trim().toLocaleLowerCase("ru");
 const list=goods.filter(g=>shopAllows(merchant,g)&&(marketCategory==="all"||g.category===marketCategory)&&g.name.toLocaleLowerCase("ru").includes(query));
 return list.length?Object.entries(categories).map(([id,name])=>{
 const items=list.filter(g=>g.category===id);
 return items.length?'<h3>'+esc(name)+'</h3>'+items.map(g=>{const q=tradeQuote(g,place,now(),hero);return '<div class="market-entry"><div><b>'+esc(g.name)+'</b><small>В сумке '+(hero.inventory[g.id]||0)+' · Вес '+itemWeight(g.id)+'</small></div><div class="dlg-actions">'+btn("Купить · "+q.buy,"buy-"+g.id)+btn("Продать · "+q.sell,"sell-"+g.id)+'</div></div>';}).join(""):"";
 }).join(""):"<p>Предметы не найдены.</p>";
}
function updateMarketResults(){const hero=h(),local=atCity(hero);if(local&&$("#market-results"))$("#market-results").innerHTML=marketItems(hero,shops(local.id).find(x=>x.id===activeShop)||shops(local.id)[0],local.id);}

const attrNames={health:"Здоровье",magicka:"Магия",stamina:"Выносливость"};
let inventoryCategory="all",inventorySelected=null;
const numberText=n=>Number(n).toLocaleString("ru-RU",{maximumFractionDigits:1});
function inventoryView(hero){
 const v=vitalsAt(hero,now()),items=inventoryItems(hero,inventoryCategory);
 const g=items.find(g=>g.id===inventorySelected)||items[0];inventorySelected=g?.id||null;
 const action=g&&inventoryAction(hero,g.id),fav=!!g&&!!hero.favorites?.includes(g.id);
 const eq=g&&equipment[g.id],effect=g&&consumables[g.id];
 const stats=g?[[eq?.damage?"Урон":eq?"Защита":effect?"Эффект":"Количество",eq?.damage??(eq?eq.armor||0:effect?Object.values(effect).some(n=>n>=10000)?"100%":Object.values(effect).reduce((a,b)=>a+b,0):hero.inventory[g.id])],["Вес",numberText(itemWeight(g.id))],["Стоимость",g.base]]:[];
 const effectText=effect?Object.entries(effect).map(([id,n])=>attrNames[id]+(n>=10000?" · полное восстановление":" +"+n)).join(" · "):"";
 return '<div class="tes-inventory"><div class="tes-inventory-top"><span>Вещи</span><span>'+esc(hero.name)+' · Уровень '+level(hero.xp)+'</span></div><div class="tes-inventory-main"><nav class="tes-categories" aria-label="Категории вещей">'+inventoryCategories.map(([id,name])=>'<button type="button" class="'+(id===inventoryCategory?"selected":"")+'" data-inv-category="'+id+'" aria-pressed="'+(id===inventoryCategory)+'">'+name+'</button>').join("")+'</nav><div class="tes-item-list" role="list" aria-label="Список предметов">'+(items.length?items.map(item=>{const worn=equipment[item.id]&&hero.equipped?.[equipment[item.id].slot]===item.id;return '<button class="tes-item '+(item.id===inventorySelected?"selected":"")+'" data-inv-item="'+item.id+'" aria-pressed="'+(item.id===inventorySelected)+'"><span class="tes-marker">'+(worn?"◇":hero.favorites?.includes(item.id)?"✦":"")+'</span><span>'+esc(item.name)+(hero.inventory[item.id]>1?" ("+hero.inventory[item.id]+")":"")+'</span></button>';}).join(""):'<p class="tes-empty">Нет предметов</p>')+'</div><section class="tes-preview" aria-live="polite">'+(g?'<div class="tes-model">'+itemArt(g.id)+'</div><div class="tes-description"><i class="corner tl"></i><i class="corner tr"></i><i class="corner bl"></i><i class="corner br"></i><h2>'+esc(g.name)+'</h2><div class="tes-stats">'+stats.map(([name,value])=>'<span>'+name+' <b>'+value+'</b></span>').join("")+'</div>'+(effectText?'<p>'+esc(effectText)+'</p>':"")+'</div>':'<div class="tes-model"><span class="tes-empty-symbol">◇</span></div><div class="tes-description"><h2>Нет предметов</h2><p>Выбери другую категорию.</p></div>')+'</section></div><div class="tes-bottom"><div class="tes-actions">'+(g&&action?'<button data-do="'+action[1]+'-'+g.id+'"><kbd>Enter</kbd>'+esc(action[0])+'</button>':"")+(g?'<button data-do="discard:'+g.id+'" '+(canDiscard(hero,g.id)?"":"disabled")+'><kbd>R</kbd>Бросить</button><button data-do="favorite:'+g.id+'"><kbd>F</kbd>'+(fav?"Убрать из избранного":"В избранное")+'</button>':"")+'<button data-nav="atlas"><kbd>Esc</kbd>Назад</button></div><div class="tes-totals"><span>Защита <b>'+armorRating(hero)+'</b></span><span>Общий вес <b>'+numberText(totalWeight(hero))+'</b></span><span>Золото <b>'+hero.gold+'</b></span><span class="tes-health" title="Здоровье '+Math.floor(v.health)+' / '+v.maxHealth+'"><i style="width:'+(v.health/v.maxHealth*100)+'%"></i></span></div></div></div>';
}
function redrawInventory(focus){
 if(page!=="inventory"||!h())return;
 other();
 if(focus){const el=document.querySelector(focus);el?.focus({preventScroll:true});}
}
function inventoryKey(e){
 if(page!=="inventory"||!h()||$("#modal").open||e.repeat||e.target.closest?.("input,textarea,select"))return;
 const key=e.key.toLowerCase(),items=inventoryItems(h(),inventoryCategory);
 if(key==="arrowdown"||key==="arrowup"){
  if(!items.length)return;e.preventDefault();
  const index=Math.max(0,items.findIndex(g=>g.id===inventorySelected));
  inventorySelected=items[Math.max(0,Math.min(items.length-1,index+(key==="arrowdown"?1:-1)))].id;
  redrawInventory('[data-inv-item="'+inventorySelected+'"]');document.activeElement?.scrollIntoView({block:"nearest"});return;
 }
 if(key==="arrowleft"||key==="arrowright"){
  e.preventDefault();const n=inventoryCategories.findIndex(([id])=>id===inventoryCategory);
  inventoryCategory=inventoryCategories[Math.max(0,Math.min(inventoryCategories.length-1,n+(key==="arrowright"?1:-1)))][0];inventorySelected=null;
  redrawInventory('[data-inv-category="'+inventoryCategory+'"]');return;
 }
 if(!inventorySelected)return;
 if(key==="f"||key==="а"){e.preventDefault();run(()=>dispatch("favorite:"+inventorySelected));}
 else if(key==="r"||key==="к"){e.preventDefault();run(()=>dispatch("discard:"+inventorySelected));}
 else if(key==="enter"&&!e.target.closest?.("button")){const action=inventoryAction(h(),inventorySelected);if(action){e.preventDefault();run(()=>dispatch(action[1]+"-"+inventorySelected));}}
}
function levelView(hero){
 const v=vitalsAt(hero,now()),points=levelPoints(hero);
 return '<div class="level-panel"><div class="kicker">Развитие героя</div><h3>Уровень '+level(hero.xp)+'</h3><div class="skill-track"><i style="width:'+(hero.xp%50)*2+'%"></i></div><p>Доступно очков: '+points+'</p><div class="attribute-grid">'+Object.entries(attrNames).map(([id,name])=>'<div><small>'+name+'</small><strong>'+v["max"+id[0].toUpperCase()+id.slice(1)]+'</strong>'+(points?btn("+10","attribute-"+id):"")+'</div>').join("")+'</div></div>';
}
function other() {
  const hero = h();
  const el = $("#other");
  if (!hero) {
    el.innerHTML =
      '<div class="sheet"><h2>' +
      (page === "journal" ? "Журнал путешественника" : "Твой персонаж") +
      "</h2><p>" +
      (page === "journal"
        ? "Здесь сохраняются поручения, награды и история посещённых городов."
        : "Выбери один из десяти народов Тамриэля и начни путешествие в Вайтране.") +
      "</p>" +
      btn("Создать персонажа", "register", "btn", "profile") +
      " " +
      btn("Войти", "login") +
      "</div>";
    return;
  }
  if(page==="skills"){el.innerHTML=skillsView(hero);return;}
  if(page==="inventory"){el.innerHTML=inventoryView(hero);return;}
  if (page === "journal") {
    const active = city(hero.quest);
    el.innerHTML =
      '<div class="sheet sheet-grid"><div><div class="kicker">Поручения</div><h2>Путевой журнал</h2><h3>Текущее задание</h3>' +
      (active
        ? "<p><b>" +
          esc(active.quest) +
          "</b><br>Доставь " +
          esc(active.cargo.toLowerCase()) +
          " в город " +
          city(active.to).name +
          ".</p>" +
          btn("Показать цель на карте", "goal")
        : "<p>Поговори с жителем города, чтобы взять поручение.</p>" +
          btn("К своему городу", "home")) +
      "<h3>Выполнено · " +
      hero.completed.length +
      " из 9</h3>" +
      (hero.completed.length
        ? '<ul class="list">' +
          hero.completed
            .map((id) => "<li>" + esc(qname(id)) + "</li>")
            .join("") +
          "</ul>"
        : "<p>Первая награда ещё впереди.</p>") +
      "<h3>Открытые места · "+(hero.discovered||[]).length+" / "+sites.length+"</h3>"+(hero.discovered||[]).map(id=>site(id)).filter(Boolean).map(p=>btn(p.name,"locate:"+p.id)).join("")+"<div class=\"dlg-actions\">"+btn("Открыть атлас","world-directory")+"</div></div><div><h3>Хроника путешествий</h3>" +
      (hero.history.length
        ? hero.history
            .map((x) => '<div class="row">' + esc(x.text) + "</div>")
            .join("")
        : "<p>Путешествие началось в Вайтране.</p>") +
      "</div></div>";
  } else {
    el.innerHTML =
      '<div class="sheet sheet-grid"><div><div class="kicker">' +
      esc(races[hero.race][0]) +
      " · Уровень " +
      level(hero.xp) +
      "</div><h2>" +
      esc(hero.name) +
      '</h2><img class="profile-portrait" src="'+portraitPath(hero.race)+'" alt="'+esc(races[hero.race][0])+'"><p>' +
      esc(races[hero.race][1]) +
      ". " +
      esc(races[hero.race][2]) +
      '</p><div class="row"><span>Опыт до нового уровня</span><b>' +
      (hero.xp % 50) +
      ' / 50</b></div><div class="row"><span>Септимы</span><b>' +
      hero.gold +
      '</b></div><div class="row"><span>Посещено владений</span><b>' +
      hero.visited.length +
      ' / 9</b></div><div class="row"><span>Фракция</span><b>' +
      esc(hero.faction || "Вольный странник") +
      '</b></div><div class="dlg-actions">' +
      (!hero.faction ? btn("Выбрать фракцию", "factions") : "") +
      btn("Выйти из аккаунта", "logout") +
      "</div><h3>Титулы владений</h3>" + ((hero.thanes||[]).length ? (hero.thanes||[]).map(id=>"<p>Тан · "+esc(city(id).name)+"</p>").join("") : "<p>Титулы ещё не получены.</p>") + "</div><div><h3>Дорожная сумка</h3>" +
      goods
        .map(
          (g) =>
            '<div class="row"><span>' +
            icon(g.icon, 16) +
            " " +
            esc(g.name) +
            "</span><b>" +
            Number(hero.inventory[g.id] || 0) +
            "</b></div>",
        )
        .join("") +
      (hero.quest
        ? '<div class="row"><span>' +
          esc(city(hero.quest).cargo) +
          "</span><small>Поручение</small></div>"
        : "") +
      '<div class="dlg-actions">' +
      btn("Посетить рынок", "market", "outline", "coin") +
      "</div><h3>Репутация во владениях</h3>" +
      cities.map((c) => {
        const score = holdReputation(hero, c.id);
        return '<div class="row"><span>' + esc(c.name) +
          '</span><b>' + esc(reputationTitle(score)) + " · " + score + "</b></div>";
      }).join("") +
      "</div></div>";
  }
}
function go(next) {
  page = next;
  menuOpen=false;syncMenu();
  locationOpen=false;syncLocationPanel();
  $("#page-title").textContent = {
    atlas: "Игровой мир",
    journal: "Журнал",
    profile: "Персонаж",
    skills: "Навыки",
    inventory: "Инвентарь",
  }[page];
  $("#atlas").hidden = false;
  document.body.classList.toggle("menu-page",page!=="atlas");
  document.body.classList.toggle("inventory-page",page==="inventory");
  $("#other").hidden = page === "atlas";
  $("#return-map").hidden=page==="atlas";
  renderHeader();
  if (page !== "atlas") other();
  else {renderMap();transform();}
  renderVitals();
}
function shell(title, body, kicker = "Скайрим Онлайн") {
  $("#dialog-content").innerHTML =
    '<div class="kicker">' +
    esc(kicker) +
    '</div><div class="dlg-title"><h2>' +
    esc(title) +
    '</h2><button class="close" data-do="close" aria-label="Закрыть">' +
    icon("x") +
    "</button></div>" +
    body +
    '<p class="error" id="form-error" role="alert"></p>';
  if (!$("#modal").open) $("#modal").showModal();
}
function close() {
  dialog = "";
  $("#modal").close();
}
function tick() {
  renderVitals();
  const j = h()?.journey;
  if (j)
    $$("[data-timer]").forEach(
      (el) =>
        (el.textContent =
          "Путь в " +
          journeyName(j) +
          " · " +
          formatTravel((j.end-now())/1000)),
    );
}
function drawPlayers(){
 const layer=$("#player-layer"),hero=h(),players=state.visitors.filter(v=>v.name!==hero?.name);
 if(hero)players.push(hero);
 const wanted=new Set(players.map(v=>v.name));
 for(const node of [...layer.children])if(!wanted.has(node.dataset.player))node.remove();
 for(const player of players){
  let node=[...layer.children].find(n=>n.dataset.player===player.name);
  if(!node){node=document.createElement("div");node.dataset.player=player.name;node.className="world-player";const label=document.createElement("span");label.textContent=player.name;node.append(label);layer.append(node);}
  node.classList.toggle("self",player.name===hero?.name);
  const p=worldPosition(player,now());node.style.left=p.x+"%";node.style.top=p.y+"%";
 }
 const route=$("#active-route"),j=hero?.journey;
 if(j){const p=worldPosition(hero,now()),target=j.target||location(j.to);route.setAttribute("x1",p.x);route.setAttribute("y1",p.y);route.setAttribute("x2",target.x);route.setAttribute("y2",target.y);route.style.display="";}
 else route.style.display="none";
 $("#world-status").textContent=hero?(j?"В пути · "+formatTravel((j.end-now())/1000):currentLocation(hero)?.name||"Дикая местность"):"Создай персонажа";
 $("#stop-world").disabled=!j;
}
function chatBody() {
  const entries = state.chat.filter(
    (e) => chatScope === "global" || e.place === h()?.place,
  );
  return entries.length
    ? entries
        .map(
          (e) =>
            "<p><b>" +
            esc(e.name) +
            '</b> <span class="subtle">· ' +
            esc(city(e.place).name) +
            "</span><br>" +
            esc(e.message) +
            "</p>",
        )
        .join("")
    : "<p>У костра пока тихо.</p>";
}
function raceDetails(id){
 const r=raceProfiles[id];
 return '<article class="race-dossier"><div class="race-intro"><img src="'+portraitPath(id)+'" alt=""><div><div class="kicker">'+esc(raceOrigins[id])+'</div><h3>'+esc(races[id][0])+'</h3><p>'+esc(r.description)+'</p></div></div><div class="race-traits"><div><small>Особенность в Skyrim</small><p>'+esc(r.passive)+'</p></div><div><small>Расовая сила</small><b>'+esc(r.power)+'</b><p>'+esc(r.powerDesc)+'</p></div></div><h4>Стартовые навыки</h4><div class="race-bonus-grid">'+Object.entries(r.bonuses).map(([id,n])=>'<span>'+esc(skillName(id))+' <b>+'+n+'</b></span>').join("")+'</div><p class="subtle">Способности, зависящие от боевой системы и окружения, пока описаны для справки. Действующий бонус проекта: '+esc(races[id][2])+'</p></article>';
}
function skillsView(hero){
 return '<div class="sheet skill-sheet"><div class="kicker">Созвездия Тамриэля</div><h2>Навыки персонажа</h2><p>Благословение: '+esc(guardianNames[hero.guardian]||"Не выбрано")+'</p>'+levelView(hero)+'<p>18 навыков · тренируйся у наставников или развивай способности игровыми действиями.</p><div class="skill-constellations">'+skillGroups.map(group=>'<section class="skill-constellation '+group.id+'"><div class="constellation-emblem" aria-hidden="true">✧</div><h3>'+esc(group.name)+'</h3>'+group.skills.map(([id,name])=>{const val=skillValue(hero,id);return '<div class="skill-entry"><span>'+esc(name)+'</span><b>'+val+'</b><div class="skill-track"><i style="width:'+val+'%"></i></div></div>';}).join("")+'</section>').join("")+'</div></div>';
}
function renderVitals(){
 const hero=h(),hud=$("#vital-hud");hud.hidden=!hero||page!=="atlas";
 if(!hero)return;
 const v=vitalsAt(hero,now());
 for(const key of ["magicka","health","stamina"]){
  const max=v["max"+key[0].toUpperCase()+key.slice(1)],bar=$("#vital-"+key),value=Math.floor(v[key]);
  bar.querySelector(".vital-fill").style.width=(v[key]/max*100)+"%";
  bar.parentElement.querySelector(".vital-value").textContent=value+" / "+max;
  bar.setAttribute("aria-valuenow",String(value));bar.setAttribute("aria-valuemax",String(max));
 }
 $("#vital-level").textContent="Уровень "+level(hero.xp);
 $("#sprint-world").disabled=!hero.journey||!!hero.journey.sprint||v.stamina<25;
 $("#light-world").disabled=v.magicka<20||(hero.lightUntil||0)>now();
 $("#heal-world").disabled=v.magicka<20||v.health>=v.maxHealth;
 $("#field").classList.toggle("magic-light",(hero.lightUntil||0)>now());
}
function raceGallery(selected){
 return '<div class="race-gallery" aria-label="Народы Тамриэля">'+races.map((race,id)=>'<button type="button" class="race-card '+(id===selected?'chosen':'')+'" data-race="'+id+'" aria-pressed="'+(id===selected)+'"><img src="'+portraitPath(id)+'" alt=""><b>'+esc(race[0])+'</b><small>'+esc(raceOrigins[id])+'</small></button>').join("")+'</div>';
}
function updateRace(id){
 const input=$('#account-form select[name="race"]'); if(!input||!races[id])return;
 input.value=String(id);$("#race-info").innerHTML=raceDetails(id);
 for(const card of document.querySelectorAll("[data-race]")){const selected=Number(card.dataset.race)===id;card.classList.toggle("chosen",selected);card.setAttribute("aria-pressed",String(selected));}
}
function show(key) {
  dialog = key;
  const hero = h(),
    c = city(selected)||city(site(selected)?.hold)||city("whiterun"),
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
    shell("Атлас Скайрима",'<p>Открыто новых мест: '+(hero?.discovered||[]).length+' / '+sites.length+'</p><label>Поиск локации<input id="directory-search" type="search" placeholder="Например, Ривервуд"></label><div id="directory-results">'+directoryBody()+'</div>',"Исследование мира");
  } else if(key==="world-site"){
    const p=site(currentLocation(hero)?.id);if(!p)return notify("Сначала доберись до локации.",true);
    let body='<p>'+esc(p.desc)+'</p>';
    if(p.type==="stone")body+='<h3>Благословение</h3><p>Один активный камень. Каждые пять повышений навыков выбранной группы дают одно дополнительное повышение в браузерной версии.</p><div class="dlg-actions">'+Object.entries(guardianNames).map(([id,name])=>btn(name+(hero.guardian===id?" · активен":""),"guardian:"+id,hero.guardian===id?"btn":"outline")).join("")+'</div>';
    else if(p.resource){const elapsed=now()-(hero.siteWork?.[p.id]??-Infinity);body+='<div class="row"><span>Ресурс</span><b>'+esc(itemName(p.resource))+'</b></div><p>Расход 10 выносливости · повторный сбор через 60 сек.</p><div class="dlg-actions">'+(elapsed>=siteCooldown?btn(siteTypes[p.type].action,"site-work","btn"):"<p>Ресурс восстанавливается. Открой окно позже.</p>")+'</div>';}
    else body+='<p>На этом этапе исследуется внешний участок локации; подземелья и противники пока не реализованы.</p><div class="dlg-actions">'+((hero.surveyed||[]).includes(p.id)?"<p>Место уже исследовано.</p>":btn(siteTypes[p.type].action,"site-survey","btn"))+'</div>';
    shell(p.name,body,siteTypes[p.type].name);
  } else if (key === "city") {
    shell(
      local.name,
      "<p>" +
        esc(local.desc) +
        '</p><div class="dlg-actions">' +
        btn("Поговорить · " + local.npc, "talk", "btn", "chat") +
        btn("Торговцы и магазины", "market", "outline", "coin") +
        btn(inns[local.id][0], "inn", "outline", "moon") +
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
    const inn=inns[local.id];
    shell(inn[0],'<p>'+esc(inn[1])+' · '+esc(local.name)+'</p><p>Здесь можно восстановить силы и купить провизию.</p><div class="row"><span>Отдых</span><b>10 септимов</b></div><div class="dlg-actions">'+btn("Снять комнату","rest-inn","btn")+btn("Купить провизию","shop-inn")+btn("Вернуться в город","city")+'</div>',"Таверна");
  } else if(key==="trainers"){
    shell("Наставники",'<p>На каждом уровне доступно пять платных занятий. Осталось: '+availableTraining(hero)+'</p>'+trainers[local.id].map(id=>'<div class="row"><span>'+esc(skillName(id))+' · '+skillValue(hero,id)+'</span><b>'+trainingPrice(hero,id)+' септ.</b></div><div class="dlg-actions">'+(availableTraining(hero)&&skillValue(hero,id)<75?btn("Обучиться","train-"+id):"")+'</div>').join("")+'<div class="dlg-actions">'+btn("Вернуться в город","city")+'</div>',esc(local.name));
  } else if(key==="housing"){
    const house=homes[local.id],prop=hero.properties?.[local.id];
    if(!house)return show("city");
    let body='<p>'+esc(local.name)+'</p>';
    if(!prop)body+='<div class="row"><span>Стоимость</span><b>'+house.price+' септимов</b></div><p>Для покупки нужен титул тана этого владения.</p><div class="dlg-actions">'+btn("Купить дом","house-buy","btn")+'</div>';
    else body+='<p>Твой дом. Здесь можно отдыхать и хранить вещи.</p><div class="dlg-actions">'+btn("Отдохнуть","rest-home","btn")+'</div><h3>Личный сундук</h3>'+goods.filter(g=>availableCount(hero,g.id)||(prop.chest?.[g.id]||0)).map(g=>'<div class="row"><span>'+esc(g.name)+'</span><b>Сумка '+availableCount(hero,g.id)+' · Сундук '+(prop.chest?.[g.id]||0)+'</b></div><div class="dlg-actions">'+(availableCount(hero,g.id)?btn("Положить","deposit-"+g.id):"")+((prop.chest?.[g.id]||0)?btn("Забрать","withdraw-"+g.id):"")+'</div>').join("");
    shell(house.name,body+'<div class="dlg-actions">'+btn("Вернуться в город","city")+'</div>',"Недвижимость");
  } else if(key==="court"){
    if(!hero)return show("register");
    const court=courts[local.id],score=holdReputation(hero,local.id),thane=(hero.thanes||[]).includes(local.id);
    const members=[["Ярл",court.jarl],["Управитель",court.steward],["Хускарл",court.housecarl],["Придворный маг",court.mage],...court.thanes.map(name=>["Тан",name])].filter(x=>x[1]);
    shell(court.palace,'<p class="subtle">'+esc(local.hold)+' · '+esc(court.politics)+'</p><div class="court-roster">'+members.map(([role,name])=>'<div class="row"><span>'+esc(role)+'</span><b>'+esc(name)+'</b></div>').join("")+'</div><h3>Аудиенция у ярла</h3><p>«'+esc(court.line)+'»</p><div class="row"><span>Репутация для титула</span><b>'+score+' / '+thaneThreshold+'</b></div><div class="dlg-actions">'+(thane?'<p>Ты — тан этого владения.</p>':score>=thaneThreshold?btn("Получить титул тана","thane-claim","btn"):btn("Помочь жителям","contract-board"))+btn("Вернуться в город","city")+'</div>',"Двор ярла · 4Э 201");
  } else if(key==="crafting"){
    if(!hero)return show("register");
    shell("Ремесленная мастерская",recipes.map(recipe=>'<div class="row"><b>'+esc(recipe.name)+'</b><small>'+Object.entries(recipe.requires).map(([id,n])=>esc(goods.find(g=>g.id===id).name)+' '+(hero.inventory[id]||0)+'/'+n).join(' · ')+'</small></div><div class="dlg-actions">'+btn("Изготовить","craft-"+recipe.id)+'</div>').join("")+'<p class="subtle">Изготовлено предметов: '+(hero.crafted||0)+'</p>',"Ремесло");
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
    const options=shops(local.id),merchant=options.find(x=>x.id===activeShop)||options[0];
    const categories={all:"Все товары",weapons:"Оружие",equipment:"Одежда и броня",potions:"Зелья",food:"Пища",ingredients:"Ингредиенты",materials:"Материалы",books:"Книги",misc:"Прочее"};
    shell(merchant.name,'<div class="shop-tabs">'+options.map(x=>btn(x.name,"shop-"+x.id,x.id===merchant.id?"btn":"outline")).join("")+'</div><p>'+esc(merchant.seller)+' · '+esc(local.name)+'</p><div class="row"><span>Кошелёк</span><b>'+hero.gold+' септимов</b></div><div class="market-filters"><label>Поиск<input id="market-search" type="search" value="'+esc(marketSearch)+'" placeholder="Название предмета"></label><label>Категория<select id="market-category">'+Object.entries(categories).map(([id,name])=>'<option value="'+id+'" '+(marketCategory===id?"selected":"")+'>'+name+'</option>').join("")+'</select></label><label>Количество<select id="trade-quantity">'+[1,2,5,10,20].map(n=>'<option '+(marketQuantity===n?"selected":"")+'>'+n+'</option>').join("")+'</select></label></div><div id="market-results">'+marketItems(hero,merchant,local.id)+'</div><p class="subtle">Цена за единицу. Надетые предметы защищены от продажи.</p>',"Торговля");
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
function updateChat() {
  if (dialog !== "chat") return;
  $("#who").textContent = state.visitors.length
    ? "Сейчас в мире: " +
      state.visitors
        .map((v) => v.name + " (" + city(v.place).name + ")")
        .join(", ")
    : "Сейчас в мире нет путешественников.";
  $(".chat-log").innerHTML = chatBody();
}
async function request(path, data) {
  const res = await fetch(
    "/api/" + path,
    data
      ? {
          method: "POST",
          headers: { "content-type": "application/json" },
          body: JSON.stringify(data),
        }
      : { cache: "no-store" },
  );
  const body = await res.json();
  if (!res.ok) throw Error(body.error || "Ошибка сервера.");
  return body;
}
function apply(next) {
  const prev = h(),
    changed = JSON.stringify(prev) !== JSON.stringify(next.hero),
    peers = JSON.stringify(state.visitors) !== JSON.stringify(next.visitors);
  const arrived =
    prev?.journey &&
    !next.hero?.journey &&
    next.hero && (!prev.journey.to || currentLocation(next.hero)?.id === prev.journey.to);
  state = next;
  delta = next.now - Date.now();
  connected = true;
  titleReady=true;
  if(!prev&&h()){selected=currentLocation(h())?.id||h().place;focusPoint(worldPosition(h(),now()));}
  if (arrived) {
    const destination=currentLocation(h());
    if(destination)selected=destination.id;
    notify(destination?"Прибытие в "+destination.name:"Путь завершён");
  }
  renderHeader();
  if (changed || peers || arrived) {
    renderMap();
    if (page !== "atlas" && (page!=="inventory"||changed)) other();
  }
  updateChat();
  drawPlayers();
  renderVitals();
}
async function refresh() {
  apply(await request("world"));
}
function connect() {
  if (socket) {
    socket.onclose = null;
    socket.onmessage = null;
    socket.close();
  }
  const ws = new WebSocket(
    (window.location.protocol === "https:" ? "wss:" : "ws:") +
      "//" +
      window.location.host +
      "/api/live",
  );
  socket = ws;
  ws.onmessage = (e) => {
    if (socket === ws) {
      try {
        apply(JSON.parse(e.data));
      } catch {}
    }
  };
  ws.onclose = () => {
    if (socket === ws)
      setTimeout(() => {
        if (socket === ws) connect();
      }, 6500);
  };
}
async function action(type, extra = {}) {
  await request("action", { type, ...extra });
  await refresh();
}
async function dispatch(key) {
  if (key === "close") return close();
  if(key==="title-return"){close();networkAfterLogin=false;setTitle(true);return;}
  if(key==="title-continue"){if(!h()||!titleReady)return;setTitle(false);return;}
  if(key==="title-new"){networkAfterLogin=false;if(h()){shell("Новый герой","<p>Текущий персонаж останется на сервере. Для нового героя выбери другое имя и пароль. Вернуться к прежнему можно через загрузку героя.</p><div class=\"dlg-actions\">"+btn("Создать героя","register","btn")+btn("Отмена","close")+"</div>","Новая игра");return;}return show("register");}
  if(key==="title-load"){networkAfterLogin=false;return show("login");}
  if(key==="title-network"){if(h()){setTitle(false);return show("chat");}networkAfterLogin=true;return show("login");}
  if(key==="title-settings"){menuOpen=false;syncMenu();return settingsDialog();}
  if(key==="title-defaults"){persistPreferences({...DEFAULT_SETTINGS});return settingsDialog();}
  if(key==="title-credits"){return shell("Авторы",'<div class="title-credits"><h3>Skyrim Online</h3><p>Независимый браузерный фан-проект. Разработка — команда проекта Skyrim Online.</p><p>По мотивам The Elder Scrolls V: Skyrim, созданной Bethesda Game Studios. Проект не является официальным продуктом Bethesda.</p><p>Карта: <a href="https://skyrimmap.com/about" target="_blank" rel="noopener noreferrer">UESP / Skyrim Map</a>. Эмблема и интерфейс созданы для браузерной адаптации.</p><p>Версия '+GAME_VERSION+'</p></div>',"Хроники Тамриэля");}
  if(key==="title-fullscreen"){return toggleFullscreen();}
  if(key==="title-logout"){if(!h())return;return shell("Выйти из аккаунта?","<p>Герой останется сохранённым на сервере. Для возвращения понадобится войти снова.</p><div class=\"dlg-actions\">"+btn("Выйти","logout","btn")+btn("Отмена","close")+"</div>","Skyrim Online");}
  if(key==="close-location"){locationOpen=false;syncLocationPanel();return;}
  if(key==="game-menu"){menuOpen=!menuOpen;syncMenu();return;}
  if(menuOpen){menuOpen=false;syncMenu();}
  if(key==="world-directory")return show(key);
  if(key.startsWith("locate:")){const id=key.slice(7);if(!location(id))return;close();selected=id;go("atlas");locationOpen=true;syncLocationPanel();zoom=Math.max(2,zoom);focusPin();return;}
  if(["city","market","contract-board","factions","court","crafting","inn","trainers","housing"].includes(key)&&h()&&!atCity(h()))return notify("Сначала доберись до города.",true);
  if (
    [
      "login",
      "register",
      "city",
      "market",
      "contract-board",
      "court",
      "crafting",
      "inn",
      "trainers",
      "housing",
      "factions",
      "quest",
      "rumor",
      "chat",
    ].includes(key)
  )
    return show(key);
  if (key === "global" || key === "local") {
    chatScope = key;
    return show("chat");
  }
  const hero = h();
  if (!hero) return show("register");
  if(key.startsWith("favorite:")){await action("favorite",{item:key.slice(9)});redrawInventory();return;}
  if(key.startsWith("discard:")){const id=key.slice(8);if(!canDiscard(hero,id))return notify("Сначала сними предмет.",true);shell("Бросить предмет?", "<p>"+esc(itemName(id))+" × 1. Предмет будет удалён из сумки.</p><div class=\"dlg-actions\">"+btn("Бросить","discard-confirm:"+id,"btn")+btn("Отмена","close")+"</div>","Инвентарь");return;}
  if(key.startsWith("discard-confirm:")){await action("discard",{item:key.slice(16)});close();redrawInventory();return;}
  if(key==="site-work"||key==="site-survey"||key.startsWith("guardian:")){const p=site(currentLocation(hero)?.id);if(!p)return notify("Сначала доберись до места.",true);await action(key==="site-work"?"site-work":key==="site-survey"?"survey":"guardian",{site:p.id,guardian:key.split(":")[1]});show("world-site");notify("Действие выполнено");return;}
  if(key.startsWith("shop-")){if(!atCity(hero))return notify("Сначала доберись до города.",true);activeShop=key.slice(5);marketCategory="all";marketSearch="";return show("market");}
  if(key==="rest-inn"||key==="rest-home"){await action("rest",{home:key==="rest-home"});show(key==="rest-home"?"housing":"inn");notify("Силы восстановлены");return;}
  if(key==="house-buy"){await action("house-buy");show("housing");notify("Дом приобретён");return;}
  if(key.startsWith("train-")){await action("train",{skill:key.slice(6)});show("trainers");return;}
  if(key.startsWith("attribute-")){await action("attribute",{stat:key.slice(10)});other();return;}
  if(["equip-","unequip-","consume-","deposit-","withdraw-"].some(p=>key.startsWith(p))){const [type,item]=key.split("-");await action(type,{item});if(type==="deposit"||type==="withdraw")show("housing");else other();return;}
  if(key==="heal-world"){await action("heal-spell");notify("Восстановление");return;}
  if(key==="sprint-world"){await action("sprint");return;}
  if(key==="light-world"){await action("light-spell");notify("Магический свет");return;}
  if(key==="stop-walk"){if(hero.journey)await action("stop");return;}
  if (key === "enter") {
    if(selected===currentLocation(hero)?.id)return show(site(selected)?"world-site":"city");
    await action("travel", { to: selected });
    locationOpen=false;syncLocationPanel();
    return notify("Путешествие началось");
  }
  if (key === "talk") {
    const first = !hero.talked.includes(hero.place);
    selected = hero.place;
    await action("talk");
    return show(first ? "first-talk" : "talk");
  }
  if (key === "goal" || key === "questplace" || key === "home") {
    if ($("#modal").open) close();
    selected =
      key === "goal" && hero.quest
        ? city(hero.quest).to
        : key === "home"
          ? currentLocation(hero)?.id||hero.place
          : selected;
    go("atlas");
    focusPin();
    return;
  }
  if(key==="thane-claim"){await action("thane");show("court");notify("Получен титул тана!");return;}
  if(key.startsWith("craft-")){await action("craft",{item:key.slice(6)});show("crafting");notify("Предмет изготовлен");return;}
  if (key === "contract-complete") {
    await action("contract");
    show("contract-board");
    notify("Контракт выполнен. Репутация выросла!");
    return;
  }
  if (["accept", "deliver", "gather"].includes(key)) {
    await action(key);
    close();
    notify(
      {
        accept: "Поручение записано в журнал",
        deliver: "Посылка доставлена. Награда получена!",
        gather: "Ресурс добавлен в дорожную сумку",
      }[key],
    );
    return;
  }
  if (key.startsWith("buy-") || key.startsWith("sell-")) {
    const [type, item] = key.split("-");
    await action(type, { item, shop:activeShop, quantity:Number($("#trade-quantity")?.value||1) });
    show("market");
    return;
  }
  if (key === "logout") {
    await request("logout", {});
    chatScope = "global";
    await refresh();
    connect();
    go("atlas");
    close();setTitle(true);
    notify("Выход выполнен");
  }
}
async function run(fn) {
  if (waiting) return;
  waiting = true;
  try {
    await fn();
  } catch (e) {
    if ($("#modal").open && $("#form-error"))
      $("#form-error").textContent = e.message;
    else notify(e.message, true);
  } finally {
    waiting = false;
  }
}
document.addEventListener("click", (e) => {
  const b = e.target.closest("button");
  if (!b) return;
  if(b.dataset.invCategory){inventoryCategory=b.dataset.invCategory;inventorySelected=null;redrawInventory();return;}
  if(b.dataset.invItem){const id=b.dataset.invItem;inventorySelected=id;redrawInventory();return;}
  if(b.dataset.race!==undefined){updateRace(Number(b.dataset.race));return;}
  if (b.dataset.city) return choose(b.dataset.city);
  if (b.dataset.nav) return go(b.dataset.nav);
  if (b.dataset.do) run(() => dispatch(b.dataset.do));
});
document.addEventListener("keydown",inventoryKey);
document.addEventListener("keydown",e=>{
 if(!titleOpen||$("#modal").open||e.repeat)return;
 const list=$("#title-nav button:not(:disabled)"),index=list.findIndex(b=>b===document.activeElement||b.classList.contains("chosen"));
 if(e.key==="ArrowDown"||e.key==="ArrowUp"){e.preventDefault();const next=list[(Math.max(0,index)+(e.key==="ArrowDown"?1:list.length-1))%list.length];if(next){for(const b of $("#title-nav button"))b.classList.toggle("chosen",b===next);next.focus({preventScroll:true});}}
 else if(e.key==="Enter"&&!document.activeElement?.closest("button")){e.preventDefault();(list[index]||list[0])?.click();}
});
$("#title-nav").addEventListener("pointerover",e=>{const target=e.target.closest("button:not(:disabled)");if(target)for(const b of $("#title-nav button"))b.classList.toggle("chosen",b===target);});
$("#title-nav").addEventListener("focusin",e=>{const target=e.target.closest("button:not(:disabled)");if(target)for(const b of $("#title-nav button"))b.classList.toggle("chosen",b===target);});
document.addEventListener("submit", (e) => {
  e.preventDefault();
  const f = e.target,
    data = new FormData(f);
  run(async () => {
    if (f.id === "account-form") {
      await request(dialog === "register" ? "register" : "login", {
        name: data.get("name"),
        password: data.get("password"),
        race: Number(data.get("race")),
      });
      close();
      await refresh();
      connect();
      selected = currentLocation(h())?.id||h().place;
      const openChat=networkAfterLogin;networkAfterLogin=false;
      setTitle(false);
      notify("Добро пожаловать, " + h().name);
      if(openChat)show("chat");
    } else if(f.id==="settings-form"){
      persistPreferences({fog:data.has("fog"),labels:data.has("labels"),routes:data.has("routes"),brightness:Number(data.get("brightness"))});close();notify("Настройки сохранены");
    } else if (f.id === "faction-form") {
      await action("join", { faction: data.get("faction") });
      close();
      other();
      notify("Присяга принята");
    } else if (f.id === "chat-form") {
      await request("chat", { phrase: Number(data.get("phrase")) });
      await refresh();
      $("#form-error").textContent = "";
    }
  });
});
document.addEventListener("change", (e) => {
  if(e.target.name==="race")updateRace(Number(e.target.value));
  if(e.target.id==="market-category"){marketCategory=e.target.value;updateMarketResults();}
  if(e.target.id==="trade-quantity")marketQuantity=Number(e.target.value);
});
$("#modal").addEventListener("close", () => (dialog = ""));
$("#modal").addEventListener("click", (e) => {
  if (e.target === $("#modal")) close();
});
$("#layers").onclick = () => {
  const el = $("#layer-menu");
  el.hidden = !el.hidden;
  $("#layers").setAttribute("aria-expanded", String(!el.hidden));
};
$("#show-routes").onchange = (e) => persistPreferences({...preferences,routes:e.target.checked});
$("#site-filter").onchange=()=>renderMap();
document.addEventListener("input",e=>{if(e.target.id==="market-search"){marketSearch=e.target.value;updateMarketResults();}if(e.target.id==="directory-search")$("#directory-results").innerHTML=directoryBody(e.target.value);if(e.target.name==="brightness"&&$("#brightness-value"))$("#brightness-value").textContent=e.target.value+"%";});
$("#show-names").onchange = (e) => persistPreferences({...preferences,labels:e.target.checked});
function mapSize(){const f=$("#field"),width=Math.max(f.clientWidth,f.clientHeight*mapAspect);return {width,height:width/mapAspect};}
function transform(){
 const f=$("#field"),terrain=$("#terrain"),size=mapSize(),mx=Math.max(0,(size.width*zoom-f.clientWidth)/2),my=Math.max(0,(size.height*zoom-f.clientHeight)/2);
 pan.x=Math.min(mx,Math.max(-mx,pan.x));pan.y=Math.min(my,Math.max(-my,pan.y));
 terrain.style.width=size.width+"px";terrain.style.height=size.height+"px";
 terrain.style.transform="translate(-50%, -50%) translate("+pan.x+"px,"+pan.y+"px) scale("+zoom+")";
 terrain.style.setProperty("--counter-zoom",1/zoom);f.classList.toggle("enlarged",size.width*zoom>f.clientWidth||size.height*zoom>f.clientHeight);
 $("#zoom-in").disabled=zoom>=6;$("#zoom-out").disabled=zoom<=1;
}
function focusPoint(c){const size=mapSize();pan={x:(0.5-c.x/100)*size.width*zoom,y:(0.5-c.y/100)*size.height*zoom};transform();}
function focusPin(){focusPoint(location(selected)||city("whiterun"));}
function zoomBy(mult){zoom=Math.max(1,Math.min(6,zoom*mult));transform();}
$("#zoom-in").onclick=()=>zoomBy(1.35);
$("#zoom-out").onclick=()=>zoomBy(1/1.35);
$("#center").onclick=()=>{zoom=h()?Math.max(zoom,2):1;focusPoint(h()?worldPosition(h(),now()):location(selected));};
$("#field").addEventListener("wheel",e=>{if(e.target.closest("button,label,input"))return;e.preventDefault();zoomBy(e.deltaY<0?1.15:1/1.15);},{passive:false});
$("#field").addEventListener("pointerdown",e=>{if(menuOpen||page!=="atlas"||e.button!==0||e.target.closest("button,label,input,select,a,.world-hud,.world-tools,#layer-menu,#vital-hud")||drag)return;drag={id:e.pointerId,x:e.clientX,y:e.clientY,panX:pan.x,panY:pan.y,moved:false};$("#field").setPointerCapture(e.pointerId);});
$("#field").addEventListener("pointermove",e=>{if(!drag||drag.id!==e.pointerId)return;const dx=e.clientX-drag.x,dy=e.clientY-drag.y;if(Math.hypot(dx,dy)>7)drag.moved=true;if(drag.moved){pan={x:drag.panX+dx,y:drag.panY+dy};transform();}});
$("#field").addEventListener("pointerup",e=>{if(!drag||drag.id!==e.pointerId)return;const clicked=!drag.moved;drag=null;if(!clicked)return;const rect=$("#terrain").getBoundingClientRect(),point={x:100*(e.clientX-rect.left)/rect.width,y:100*(e.clientY-rect.top)/rect.height};if(point.x<2||point.x>98||point.y<2||point.y>98)return;run(async()=>{if(!h())return show("register");await action("walk",{point});locationOpen=false;syncLocationPanel();});});
$("#field").addEventListener("pointercancel",()=>drag=null);
$("#field").addEventListener("lostpointercapture",()=>drag=null);
$("#toggle-location").onclick=()=>{if(!locationOpen&&currentLocation(h()))selected=currentLocation(h()).id;locationOpen=!locationOpen;renderMap();};
document.addEventListener("fullscreenchange",transform);
async function toggleFullscreen() {
  try {
    if (document.fullscreenElement) await document.exitFullscreen();
    else await document.documentElement.requestFullscreen();
  } catch {
    notify("Полный экран недоступен в этом браузере", true);
  }
}
$("#expand").onclick=toggleFullscreen;
$("#online").onclick = () => show("chat");
document.addEventListener("keydown",e=>{if(e.target.closest?.("input,textarea,select")||$("#modal").open||e.repeat||titleOpen)return;if(e.key==="Escape"){if(page!=="atlas")go("atlas");else if(menuOpen){menuOpen=false;syncMenu();}else if(locationOpen){locationOpen=false;syncLocationPanel();}else{menuOpen=true;syncMenu();}}else if(e.key.toLowerCase()==="m"||e.key.toLowerCase()==="ь"){go("atlas");}});
window.addEventListener("resize", transform);
renderMap();
applyPreferences();
renderHeader();
syncMenu();
transform();
focusPoint(location(selected));
refresh().catch(() => {titleReady=true;renderHeader();notify("Связь с миром прервана. Пробуем снова.", true);});
connect();
setInterval(() => {
  if (socket?.readyState === WebSocket.OPEN) socket.send("sync");
}, 12000);
setInterval(tick, 500);
function frame(){if(!titleOpen)drawPlayers();requestAnimationFrame(frame);}
requestAnimationFrame(frame);
setInterval(() => {
  if (!socket || socket.readyState !== WebSocket.OPEN)
    refresh().catch(() => {
      connected = false;
      renderHeader();
    });
}, 5000);
