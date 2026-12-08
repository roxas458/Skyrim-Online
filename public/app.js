import {enemyDirectory,enemySiteMarkup,createEnemyMap} from "./ui/enemy-view.js";
import {houseCollections} from "./housing.js";
import {housingDirectory,homeCollectionMarkup} from "./ui/housing-view.js";
import {localMarketMarkup} from "./ui/local-market-view.js";
import {localProfile,localRecordText} from "./location-development.js";
import {locationDevelopmentMarkup,locationDevelopmentDirectory} from "./ui/location-development-view.js";
import {visibleAtlasPins} from "./atlas-detail.js";
import {createMapQuality} from "./ui/map-quality.js";
import {boundaryMarkup} from "./hold-boundaries.js";
import {followerDirectory} from "./ui/follower-view.js";
import {storyById} from "./story-quests.js";
import {storyDirectory,storyMarkup} from "./ui/story-view.js";
import {campaignMarkup} from "./ui/campaign-view.js";
import {sideStoryDirectory} from "./ui/side-story-view.js";
import {loreAtlas,regionLoreMarkup} from "./ui/regional-lore-view.js";
import {encounterDirectory,encounterMarkup,createRoadEncounterMap} from "./ui/road-encounter-view.js";
import {encounterById,nearbyRoadEncounters,encounterRecord} from "./road-encounters.js";
import {coopMarkup,tradeMarkup} from "./ui/coop-view.js";
import {guildDirectory,guildMarkup} from "./ui/guild-view.js";
import {audienceMarkup} from "./ui/war-immersion-view.js";
import {guildById} from "./guilds.js";
import {justiceMarkup,durationText} from "./ui/justice-view.js";
import {archiveHold} from "./justice.js";
import {libraryMarkup,bookMarkup} from "./ui/book-view.js";
import {loreById,bookmarkPage} from "./books.js";
import {dungeonDirectory,dungeonOverview,dungeonClue} from "./ui/dungeon-view.js";
import {dungeonById,dungeonProgress} from "./dungeons.js";
import {craftingDirectory,craftingMarkup} from "./ui/crafting-view.js";
import {stationById} from "./crafting.js";
import {centerSkillRail} from "./ui/constellation-view.js";
import {perkById} from "./perks.js";
import {createInteriorView,buildingDirectory,buildingDetails} from "./ui/interior-view.js";
import {buildingById,interiorRoom,objectsFor,objectNear,interiorMoving} from "./interiors.js";
import {crossMenuMarkup,updateCrossMenu,crossDirection} from "./ui/cross-menu-view.js";
import {magicMarkup,defaultMagicState,magicSelection} from "./ui/magic-view.js";
import {activeMagic,magicCategories,magicState,spellAvailability,spellById,spellCost} from "./spells.js";
import {allSkills} from "./character.js";
import {householdDialog} from "./ui/household-view.js";
import {simulationMarkup,temperatureText} from "./ui/world-simulation-view.js";
import {calendarAt} from "./world-calendar.js";
import {eventDialog} from "./ui/event-view.js";
import {householdById} from "./households.js";
import {npcAnchors} from "./npc-movement.js";
import {creatorMarkup,renderCreator,creatorClick,creatorChange,creatorAppearance} from "./ui/creator.js";
import {initialPrologue,advancePrologue,validPrologue} from "./prologue.js";
import {prologueMarkup} from "./ui/prologue-view.js";
let newPrologue=initialPrologue();
import {createMapView} from "./ui/map-view.js";
import {npcDialog,npcMapDialog} from "./ui/npc-view.js";
import {bindConversationKeys} from "./ui/immersive-dialogue.js";
import {settlementDialog} from "./ui/settlement-view.js";
import {communityDirectoryMarkup} from "./ui/community-view.js";
import {developmentMarkup} from "./ui/development-view.js";
import {roadLayerMarkup,carriageMarkup,signpostMarkup} from "./ui/road-view.js";
import {roadJunctions} from "./roads.js";
import {createWildlifeMap,wildlifeDirectory,habitatMarkup,creatureMarkup} from "./ui/wildlife-view.js";
import {createDragonMap,dragonDirectory} from "./ui/dragon-view.js";
import {habitatById,wildlifeById,speciesById} from "./wildlife.js";
import {createNpcMap} from "./ui/npc-map.js";
import {createCaravanMap} from "./ui/caravan-map.js";
import {caravanDialog} from "./ui/caravan-view.js";
import {caravanById,caravanMotion} from "./caravans.js";
import {survivalEnabled,survivalCanSprint} from "./survival.js";
import {survivalMeters,survivalDialog} from "./ui/survival-view.js";
import {npcById} from "./npcs.js";
import {npcMotion} from "./npc-movement.js";
import {interactionState,nearbyResidents,TALK_RADIUS} from "./proximity.js";
import {createEncounterHud} from "./ui/encounter-hud.js";
import {conversationLog} from "./ui/conversation-log.js";
import {renderProfile} from "./ui/profile-view.js";
import {defaultJournalState,journalSelection} from "./ui/journal-view.js";
import {journalTabs,questCategories,statCategories,journalDate} from "./quest-journal.js";
import {renderPlayers} from "./ui/player-view.js";
import {setText} from "./ui/map-viewport.js";
import {isRealtime} from "./realtime-combat.js";
import {combatMarkup,updateCombatClock} from "./ui/combat-view.js";
import {request,createConnection,createSnapshotGate} from "./net/client.js";
import {mobileLayout,defaultMobilePanes,mobilePaneFor,mountMobilePane,updateMobilePane} from "./ui/mobile-ui.js";
import {createMapController} from "./ui/map-controller.js";
import {renderDialog} from "./ui/dialogs.js";
import {marketItems as renderMarketItems,defaultTradeView,tradeSelection,tradeCategories} from "./ui/market-view.js";
import {inventoryView as renderInventory} from "./ui/inventory-view.js";
import {filterItems,inventorySorts} from "./ui/list-tools.js";
import {enhanceWindow,enhanceAtlas,enhanceMarket,updateCommunityFilter,captureWindow,restoreWindow,clearWindowTools} from "./ui/window-tools.js";
import {raceDetails as renderRaceDetails,skillsView as renderSkills,raceGallery as renderRaceGallery} from "./ui/character-view.js";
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
import {GAME_VERSION,GAME_STAGE,DEFAULT_SETTINGS,loadSettings,saveSettings,titleMenuIndex,titleConnectionText} from "./title.js";
import {releaseMarkup} from "./ui/release-view.js";
import {civilWarMarkup} from "./ui/civil-war-view.js";
import {provinceLocalMarkup} from "./ui/province-view.js";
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
    visitors: [],coop:null,roadEncounters:[],
    chat: [],
    now: Date.now(),
    climate: climate(),
  },
  selected = "whiterun",
  page = "atlas",
  dialog = "",
  connected = false,
  delta = 0,
  locationOpen = false,
  menuOpen = false,
  directoryOpen = null,
  crossOpen=false,crossSelected="skills",crossReturn=null,
  titleOpen = true,
  titleReady = false,
  titleFailed = false,
  titleTouched = false,
  networkAfterLogin = false,
  toastTimer,
  waiting = false,
  chatScope = "global";
let mobilePanes=defaultMobilePanes(),mapBrowse=false;
const now = () => Date.now() + delta;
const snapshotGate=createSnapshotGate();
const {connect}=createConnection({apply,refresh,onOffline:()=>{connected=false;titleFailed=true;renderHeader();}});
let preferences;try{preferences=loadSettings(window.localStorage);}catch{preferences={...DEFAULT_SETTINGS};}
const atCity=hero=>hero&&!hero.journey?nearbyCity(basePosition(hero)):null;
const journeyName=j=>location(j?.to)?.name||"выбранную точку";
const terrainImage=$("#terrain > img");
const mapQuality=createMapQuality({image:terrainImage,warning:$("#map-warning"),status:$("#map-quality-status")});
$("#hold-layer").innerHTML=boundaryMarkup();
const h = () => state.hero;
let atlasViewport=null;
function syncAtlasDetail(view=atlasViewport){if(!view)return;atlasViewport=view;const nodes=[...$("#pins").querySelectorAll("[data-city]")],entries=nodes.map(n=>location(n.dataset.city)).filter(Boolean).map(p=>({...p,type:p.type||"capital"})),filtered=$("#site-filter").value!=="all"||$("#hold-filter").value!=="all";const shown=visibleAtlasPins(entries,view,{selected,filtered,known:h()?.discovered||[]});for(const n of nodes)n.hidden=!shown.has(n.dataset.city);$("#atlas-pin-count").textContent="В области карты: "+shown.size+" / "+entries.length+" · всего "+(sites.length+cities.length);}
const {transform,resize,focusPoint,focusPin,focusSelected}=createMapController({$,h,now,onViewport:view=>{mapQuality.update(view);syncAtlasDetail(view);},getSelected:()=>selected,isBlocked:()=>!!h()?.interior||crossOpen||menuOpen||directoryOpen||page!=="atlas"||titleOpen,onWalk:point=>run(async()=>{if(mapBrowse&&mobileLayout())return;if(!h())return show("register");await action("walk",{point});locationOpen=false;syncLocationPanel();})});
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
$("#routes").hidden=true;
$("#routes").innerHTML=roadLayerMarkup();
function notify(msg, bad = false) {
  const t = $("#toast");
  const message=String(msg);
  t.replaceChildren();
  const symbol=document.createElement("span");symbol.className="toast-icon";symbol.setAttribute("aria-hidden","true");symbol.innerHTML=icon(bad?"x":"check",20);
  const copy=document.createElement("span");copy.className="toast-copy";copy.textContent=message;
  t.append(symbol,copy);
  t.className = "toast visible" + (bad ? " bad" : "");
  const inline=$("#dialog-notice");
  if(inline){inline.textContent=message;inline.className="dialog-notice"+(bad?" bad":"");inline.hidden=false;}
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => {t.className="toast";const notice=$("#dialog-notice");if(notice)notice.hidden=true;}, 3400);
}
function choose(id) {
  if(!$("#layer-menu").hidden)setLayers(false);
  selected = id;
  locationOpen=true;
  renderMap();
}
const encounterHud=createEncounterHud({root:$("#encounter-overlay"),rings:$("#interaction-rings"),hero:h,now,visible:()=>!titleOpen&&page==="atlas"&&!menuOpen&&!crossOpen&&!$("#modal").open,preferences:()=>preferences});
const wildlifeMap=createWildlifeMap({layer:$("#wildlife-layer"),terrain:$("#terrain"),now,hero:h,enabled:()=>$("#show-wildlife").checked&&!h()?.interior});
const dragonMap=createDragonMap({layer:$("#dragon-layer"),now,enabled:()=>$("#show-wildlife").checked&&!h()?.interior});
let lastWildlifeEncounter=null,lastWildlifeNotice=-Infinity,lastRoadNotice=null;
const enemyMap=createEnemyMap({layer:$("#enemy-layer"),data:()=>state.enemyPopulation,visible:()=>!!h()&&!h().interior&&!titleOpen&&page==="atlas"&&$("#show-enemies").checked});
const roadEncounterMap=createRoadEncounterMap({layer:$("#road-encounter-layer"),hero:h,now,shared:()=>state.roadEncounters||[],visible:()=>!titleOpen&&page==="atlas"});
const npcMap=createNpcMap({layer:$("#npc-layer"),terrain:$("#terrain"),now,enabled:()=>preferences.npcMarkers,speaker:encounterHud.speaker});
const caravanMap=createCaravanMap({layer:$("#caravan-layer"),now,enabled:()=>preferences.caravanMarkers});
const interiorView=createInteriorView({root:$("#interior-world"),pins:$("#building-layer"),terrain:$("#terrain"),hero:h,visitors:()=>state.visitors,enemyData:()=>state.enemyPopulation,warState:()=>state.civilWar,partyIds:()=>state.coop?.party?.members.map(m=>m.id)||[],now,esc,visible:()=>!titleOpen&&page==="atlas",selected:()=>selected,walk:point=>run(()=>action("interior-walk",{point})),speaker:encounterHud.speaker});
const {renderMap,directoryBody}=createMapView({$,h,now,getSelected:()=>selected,getState:()=>state,esc,btn,note,atCity,syncLocationPanel,tick,onPins:()=>syncAtlasDetail()});
function syncLocationPanel(){
 $("#location").hidden=!locationOpen;
 $("#toggle-location").setAttribute("aria-expanded",String(locationOpen));
}
function setDirectory(group=null,restoreFocus=false){
 const previous=directoryOpen;
 directoryOpen=group&&$("#game-group-"+group)?group:null;
 $("#game-directory").hidden=!directoryOpen;
 for(const panel of $$('[data-game-panel]'))panel.hidden=panel.dataset.gamePanel!==directoryOpen;
 for(const button of $$('[data-game-group]'))button.setAttribute('aria-expanded',String(button.dataset.gameGroup===directoryOpen));
 if(restoreFocus&&previous&&!directoryOpen)$(`[data-game-group="${previous}"]`)?.focus({preventScroll:true});
}
function syncMenu(){
 if(menuOpen&&crossOpen)setCross(false);
 if(menuOpen)setDirectory();
 $("#game-menu").hidden=!menuOpen;
 $("#menu-toggle").setAttribute("aria-expanded",String(menuOpen));
 for(const selector of ['#game-bar','#atlas','#other','#return-map'])$(selector).inert=menuOpen||crossOpen;
 document.body.classList.toggle('system-open',menuOpen);
}
function pickTitle(button,focus=false){
 if(!button||button.disabled)return;
 for(const b of $$("#title-nav button"))b.classList.toggle("chosen",b===button);
 if(focus){button.focus({preventScroll:true});button.scrollIntoView({block:"nearest",inline:"nearest"});}
}
function titleSync(){
 const hero=h(),view=titleConnectionText(titleReady,connected,titleFailed,hero?{name:hero.name,level:level(hero.xp)}:null);
 const setText=(id,text)=>{const el=$(id);if(el.textContent!==text)el.textContent=text;};
 setText("#title-version",GAME_VERSION.replace("+","."));setText("#title-stage","· "+GAME_STAGE);
 $("#title-continue").disabled=!view.canContinue;$("#title-logout").disabled=!view.canContinue;
 setText("#title-session",view.session);setText("#title-connection",view.connection);
 $("#title-connection").classList.toggle("live",connected);$("#title-retry").hidden=!view.retry;
 const picked=$("#title-nav .chosen"),preferred=view.canContinue?$("#title-continue"):$('[data-do="title-new"]');
 if(!titleTouched||!picked||picked.disabled)pickTitle(preferred);
}
function setTitle(open){
 titleOpen=open;document.body.classList.toggle("title-active",open);
 $("#title-screen").hidden=!open;$("main").inert=open;
 if(open){setLayers(false);setDirectory();setCross(false);menuOpen=false;syncMenu();locationOpen=false;syncLocationPanel();titleTouched=false;titleSync();if(!$("#modal").open)pickTitle($("#title-nav .chosen"),true);}
 else{go("atlas");transform();if(h())focusPoint(worldPosition(h(),now()));}
}
function applyPreferences(){
 document.body.classList.toggle("no-title-fog",!preferences.fog);
 document.documentElement.style.setProperty("--map-brightness",String(preferences.brightness/100));
 $("#show-names").checked=preferences.labels;$("#pins").classList.toggle("nonames",!preferences.labels);
 $("#show-holds").checked=preferences.holdBorders;$("#hold-layer").hidden=!preferences.holdBorders;$("#terrain").classList.toggle("hide-hold-names",!preferences.labels);
 $("#show-routes").checked=preferences.routes;$("#routes").hidden=!preferences.routes;
 $("#show-npcs").checked=preferences.npcMarkers;npcMap.render(true);
 $("#show-caravans").checked=preferences.caravanMarkers;caravanMap.render(true);
}
function persistPreferences(next){try{preferences=saveSettings(window.localStorage,next);}catch{preferences={...next};}applyPreferences();}
function settingsDialog(){
 shell("Настройки",'<form id="settings-form" class="title-settings-form"><h3>Изображение</h3><label class="setting-line"><span>Анимация тумана</span><input type="checkbox" name="fog" '+(preferences.fog?"checked":"")+'></label><label class="setting-line"><span>Названия локаций</span><input type="checkbox" name="labels" '+(preferences.labels?"checked":"")+'></label><label class="setting-line"><span>Дороги и перекрёстки</span><input type="checkbox" name="routes" '+(preferences.routes?"checked":"")+'></label><label class="setting-line"><span>Границы владений</span><input type="checkbox" name="holdBorders" '+(preferences.holdBorders?"checked":"")+'></label><label class="setting-line"><span>Жители на карте</span><input type="checkbox" name="npcMarkers" '+(preferences.npcMarkers?"checked":"")+'></label><label class="setting-line"><span>Караваны на карте</span><input type="checkbox" name="caravanMarkers" '+(preferences.caravanMarkers?"checked":"")+'></label><h3>Живой мир</h3><label class="setting-line"><span>Субтитры NPC</span><input type="checkbox" name="subtitles" '+(preferences.subtitles?"checked":"")+'></label><label class="setting-line"><span>Голоса NPC (если есть локальный русский голос)</span><input type="checkbox" name="npcVoices" '+(preferences.npcVoices?"checked":"")+'></label><label class="setting-line"><span>Радиусы взаимодействия</span><input type="checkbox" name="interactionRadius" '+(preferences.interactionRadius?"checked":"")+'></label><label>Яркость карты <output id="brightness-value">'+preferences.brightness+'%</output><input name="brightness" type="range" min="70" max="130" step="5" value="'+preferences.brightness+'"></label><div class="dlg-actions"><button class="btn" type="submit">Применить</button><button type="button" class="outline" data-do="title-defaults">По умолчанию</button><button type="button" class="outline" data-do="title-fullscreen">Полный экран</button></div></form><p class="subtle">Настройки сохраняются в этом браузере. Esc — меню, M — карта, F11 — полный экран.</p>',"Skyrim Online · "+GAME_VERSION);
}
function renderHeader() {
  const cl = state.climate;
  $("#skytime").textContent =
    cl.phase + " · " + String(cl.hour).padStart(2, "0") + ":00";
  $("#skyweather").textContent = cl.weather+(Number.isFinite(cl.temperature)?" · "+temperatureText(cl.temperature):"");
  const date=state.calendar||calendarAt(state.now);$("#world-date").textContent=date.date+" · "+date.season;
  const sky=$("#skyicon"),symbol=cl.phase==="Ночь"?"moon":"sun";if(sky.dataset.symbol!==symbol){sky.innerHTML=icon(symbol,27);sky.dataset.symbol=symbol;}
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
let activeShop="market",marketCategory="all",marketSearch="",marketQuantity=1,tradeView=defaultTradeView();
function marketItems(hero,merchant,place,options){
 activeShop=merchant.id;
 const s=tradeSelection(hero,merchant,place,now(),state.market,tradeView);
 tradeView={...tradeView,page:s.page,selected:s.selected?.g.id||null,quantity:s.quantity};
 return renderMarketItems(hero,merchant,place,{now,esc,btn,market:state.market,view:tradeView,options,selection:s});
}
function updateMarketResults(reset=false){
 const hero=h(),local=atCity(hero),root=$("#market-results"),modal=$("#modal");if(!root)return;if(!hero||!local){close();return;}
 const room=interiorRoom(hero),options=shops(local.id).filter(s=>!room||room.kind==="shop"&&s.id==="local"||room.kind==="inn"&&s.id==="inn"),merchant=options.find(s=>s.id===activeShop)||options[0];if(!merchant)return close();
 const previous=captureWindow(modal,modal.dataset.uiWindow),list=root.querySelector(".trade-list"),cats=root.querySelector(".trade-categories"),preview=root.querySelector(".trade-preview"),top=list?.scrollTop||0,catTop=cats?.scrollTop||0,catLeft=cats?.scrollLeft||0,detailTop=preview?.scrollTop||0;
 root.innerHTML=marketItems(hero,merchant,local.id,options);
 restoreWindow(modal,previous);
 const next=root.querySelector(".trade-list"),nav=root.querySelector(".trade-categories"),detail=root.querySelector(".trade-preview");
 if(next)next.scrollTop=reset?0:top;if(nav){nav.scrollTop=catTop;nav.scrollLeft=catLeft;}if(detail)detail.scrollTop=reset?0:detailTop;
}
function resetTrade(){tradeView=defaultTradeView();marketQuantity=1;marketCategory="all";marketSearch="";}


const attrNames={health:"Здоровье",magicka:"Магия",stamina:"Выносливость"};
let inventoryCategory="all",inventorySelected=null,inventoryQuery="",inventorySort="name";
let craftView={station:null,filter:"all",page:0,selection:null,quantity:1};
const numberText=n=>Number(n).toLocaleString("ru-RU",{maximumFractionDigits:1});
function inventoryView(hero){const result=renderInventory(hero,{now,inventoryCategory,inventorySelected,inventoryQuery,inventorySort,esc,numberText,attrNames});inventorySelected=result.selected;return result.html;}
function redrawInventory(focus){
 if(page!=="inventory"||!h())return;
 other();
 if(focus){const el=document.querySelector(focus);el?.focus({preventScroll:true});}
}
function inventoryKey(e){
 if(titleOpen||page!=="inventory"||!h()||$("#modal").open||e.repeat||e.ctrlKey||e.metaKey||e.altKey||e.target.closest?.("input,textarea,select"))return;
 const key=e.key.toLowerCase(),items=filterItems(inventoryItems(h(),inventoryCategory),h().inventory,inventoryQuery,inventorySort,itemWeight);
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
let journalState=defaultJournalState();
let magicUI=defaultMagicState(),selectedSkill="restoration",selectedPerk=null;
function other(){const root=$("#other"),journalScroll=[".journal-list",".journal-right",".tes-preview",".magic-list",".magic-detail",".skill-studio-body"].map(s=>[s,root.querySelector(s)?.scrollTop||0]),oldList=root.querySelector(".tes-item-list"),oldListTop=oldList?.scrollTop||0,oldCategories=root.querySelector(".tes-categories"),oldCategoryScroll=oldCategories?.scrollLeft||0,active=document.activeElement,filterFocus=root.contains(active)&&["inventory-search","inventory-sort","journal-search","journal-status-filter"].includes(active.id)?{id:active.id,start:active.selectionStart,end:active.selectionEnd}:null;const rail=$("#other .sky-rail"),oldKey=rail?.querySelector(".chosen")?.dataset.do,oldLeft=rail?.scrollLeft;renderProfile({hero:h(),page,$,esc,btn,qname,skillsView,inventoryView,magicView:hero=>magicMarkup(hero,now(),magicUI,esc),now,journalState});mountMobilePane(root,page,mobilePanes[page]);if(page==="skills"){const next=$("#other .sky-rail");if(next&&oldKey===next.querySelector(".chosen")?.dataset.do&&oldLeft!==undefined)next.scrollLeft=oldLeft;else centerSkillRail($("#other"));}if(page==="inventory"){const list=root.querySelector(".tes-item-list"),categories=root.querySelector(".tes-categories");if(list)list.scrollTop=oldListTop;if(categories)categories.scrollLeft=oldCategoryScroll;}for(const [selector,top] of journalScroll){const el=root.querySelector(selector);if(el)el.scrollTop=top;}if(filterFocus){const el=document.getElementById(filterFocus.id);if(el){el.focus({preventScroll:true});if(filterFocus.start!==null&&filterFocus.start!==undefined&&el.setSelectionRange)try{el.setSelectionRange(filterFocus.start,filterFocus.end);}catch{}}}}
function setCross(open){
 const root=$("#cross-menu");if(open===crossOpen)return;
 if(open&&(titleOpen||!h()||$("#modal").open))return;
 crossOpen=open;root.hidden=!open;document.body.classList.toggle("cross-open",open);$("#cross-toggle").setAttribute("aria-expanded",String(open));
 $("#atlas").inert=open;$("#other").inert=open;$("#return-map").inert=open;$("#game-bar").inert=open;if(open)setDirectory();
 if(open){crossReturn=document.activeElement;menuOpen=false;syncMenu();locationOpen=false;syncLocationPanel();$("#layer-menu").hidden=true;updateCrossMenu(root,h(),now(),crossSelected);root.querySelector('[data-cross-choice="'+crossSelected+'"]')?.focus({preventScroll:true});}
 else{if(crossReturn?.isConnected&&!crossReturn.closest("[hidden]"))crossReturn.focus({preventScroll:true});crossReturn=null;}
}
function crossKey(e){
 if(titleOpen||$("#modal").open||e.repeat||e.target.closest?.("input,textarea,select")||e.ctrlKey||e.altKey||e.metaKey)return;
 if(e.key==="Tab"&&h()&&!menuOpen&&!directoryOpen&&!e.target.closest?.("#game-bar,#game-directory")){e.preventDefault();e.stopImmediatePropagation();setCross(!crossOpen);return;}
 if(!crossOpen)return;
 if(e.key==="Escape"){e.preventDefault();e.stopImmediatePropagation();setCross(false);return;}
 const dest=crossDirection(e.key);
 if(dest){e.preventDefault();e.stopImmediatePropagation();crossSelected=dest;updateCrossMenu($("#cross-menu"),h(),now(),dest);$('[data-cross-choice="'+dest+'"]')?.focus({preventScroll:true});return;}
 if(e.key==="Enter"&&!e.target.closest?.("button")){e.preventDefault();go(crossSelected);}
 else if(e.key!=="Enter"&&e.key!==" "){e.stopImmediatePropagation();}
}

function journalAction(key){
 if(key==="journal-back"){go("atlas");return true;}
 if(!key.startsWith("journal-"))return false;
 const sep=key.indexOf(":"),type=key.slice(0,sep),value=key.slice(sep+1);
 if(type==="journal-tab"&&journalTabs.some(([id])=>id===value)){journalState.tab=value;mobilePanes.journal=mobilePaneFor("journal","tab");}
 else if(type==="journal-category"&&questCategories.some(([id])=>id===value)){journalState.category=value;journalState.selected=null;mobilePanes.journal="list";}
 else if(type==="journal-stat"&&statCategories.some(([id])=>id===value)){journalState.stat=value;mobilePanes.journal="detail";}
 else if(type==="journal-select"&&journalSelection(h(),now(),journalState).entries.some(q=>q.id===value)){journalState.selected=value;mobilePanes.journal=mobilePaneFor("journal","select");}
 else return false;
 const same=page==="journal";if(same){other();if(type==="journal-select")$(".journal-right")?.scrollTo(0,0);else {if($(".journal-list"))$(".journal-list").scrollTop=0;if($(".journal-right"))$(".journal-right").scrollTop=0;}}
 else go("journal");return true;
}
function journalKey(e){
 if(titleOpen||$("#modal").open||e.repeat||e.target.closest?.("input,textarea,select")||e.altKey||e.ctrlKey||e.metaKey)return;
 const key=e.key.toLowerCase();
 if(key==="j"||key==="о"){e.preventDefault();go(page==="journal"?"atlas":"journal");return;}
 if(page!=="journal")return;
 if(["arrowleft","arrowright","a","d","ф","в"].includes(key)){e.preventDefault();const step=["arrowright","d","в"].includes(key)?1:-1,i=journalTabs.findIndex(([id])=>id===journalState.tab);journalAction("journal-tab:"+journalTabs[(i+step+journalTabs.length)%journalTabs.length][0]);return;}
 if(!["arrowup","arrowdown","w","s","ц","ы"].includes(key))return;
 const controls=[...$$("#other .journal-list button")];if(!controls.length)return;e.preventDefault();
 const focused=controls.indexOf(document.activeElement),i=Math.max(0,focused>=0?focused:controls.findIndex(b=>b.classList.contains("chosen"))),next=controls[Math.max(0,Math.min(controls.length-1,i+(["arrowdown","s","ы"].includes(key)?1:-1)))];
 if(journalState.tab!=="system"){const action=next.dataset.do;journalAction(action);const el=$$("#other .journal-list button").find(b=>b.dataset.do===action);el?.focus({preventScroll:true});el?.scrollIntoView({block:"nearest"});}
 else{next.focus({preventScroll:true});next.scrollIntoView({block:"nearest"});}
}
function go(next) {
  if(next!==page&&Object.hasOwn(mobilePanes,next))mobilePanes[next]="list";
  setCross(false);
  page = next;
  setLayers(false);setDirectory();menuOpen=false;syncMenu();
  locationOpen=false;syncLocationPanel();
  $("#page-title").textContent = {
    atlas: "Игровой мир",
    journal: "Журнал",
    profile: "Персонаж",
    skills: "Навыки",
    inventory: "Инвентарь",
    magic:"Магия",
  }[page];
  $("#atlas").hidden = false;
  document.body.classList.toggle("menu-page",page!=="atlas");
  document.body.classList.toggle("inventory-page",page==="inventory");
  document.body.classList.toggle("journal-page",page==="journal");
  document.body.classList.toggle("magic-page",page==="magic");
  document.body.classList.toggle("skills-page",page==="skills");
  $("#other").hidden = page === "atlas";
  $("#return-map").hidden=page==="atlas";
  renderHeader();
  if (page !== "atlas") other();
  else {renderMap();transform();}
  renderVitals();
}
function shell(title, body, kicker = "Скайрим Онлайн") {
  const modal=$("#modal"),content=$("#dialog-content"),windowKey=dialog+"|"+title,previous=captureWindow(modal,windowKey);
  modal.classList.remove("creator-modal","conversation-modal","trade-modal");
  modal.setAttribute("aria-label",title);
  content.innerHTML =
    '<div class="kicker">' +
    esc(kicker) +
    '</div><div class="dlg-title"><h2>' +
    esc(title) +
    '</h2><button class="close" data-do="close" aria-label="Закрыть">' +
    icon("x") +
    "</button></div>" +
    body +
    '<p class="dialog-notice" id="dialog-notice" role="status" hidden></p><p class="error" id="form-error" role="alert"></p>';
  // Detect the rendered class token, not an exact HTML string: prologue adds a second class.
  const immersive=!!content.querySelector(":scope > .immersive-conversation");
  modal.classList.toggle("conversation-modal",immersive);
  const trading=!!content.querySelector(".tes-trade");modal.classList.toggle("trade-modal",trading);
  enhanceWindow(modal,content,windowKey,!trading&&!immersive&&!["register","appearance"].includes(dialog)&&!content.querySelector(".lore-reader,.craft-studio"));
  if (!modal.open) modal.showModal();
  if(previous&&!immersive)restoreWindow(modal,previous);else modal.scrollTop=0;
  if(immersive){const first=modal.querySelector(".conversation-option:not(:disabled)");first?.focus({preventScroll:true});}
}
function close() {
  dialog = "";
  $("#modal").close();
}
function tick() {
  if(document.hidden)return;
  for(const el of $$("[data-road-until]"))el.textContent=Math.max(0,Math.ceil((Number(el.dataset.roadUntil)-now())/1000));
  for(const el of $$("[data-justice-until]"))el.textContent=durationText(Number(el.dataset.justiceUntil)-now());
  renderVitals();
  if(crossOpen)updateCrossMenu($("#cross-menu"),h(),now(),crossSelected);
  if(page==="magic"&&h()&&!crossOpen){const root=$(".tes-magic"),v=vitalsAt(h(),now());if(root){const pool=root.querySelector(".magic-pool");pool.querySelector("b").textContent=Math.floor(v.magicka)+" / "+v.maxMagicka;pool.querySelector("i").style.width=(v.magicka/v.maxMagicka*100)+"%";const equipped=magicState(h());for(const hand of ["left","right"]){const s=spellById(equipped[hand]),b=root.querySelector('[data-do="magic-cast:'+hand+'"]');if(b)b.disabled=!s||!spellAvailability(h(),s,now()).canCast;}for(const timer of root.querySelectorAll("[data-magic-effect-time]")){const seconds=Math.max(0,Math.ceil((Number(timer.dataset.magicEffectTime)-now())/1000));timer.textContent=seconds?seconds+" сек.":"Завершён";}}}
  if(page==="journal"&&$("#journal-date"))$("#journal-date").textContent=journalDate(now());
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
function drawPlayers(){return renderPlayers({$,h,state,now});}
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
            esc(location(e.place)?.name||"В пути") +
            "</span><br>" +
            esc(e.message) +
            "</p>",
        )
        .join("")
    : "<p>У костра пока тихо.</p>";
}
function raceDetails(id){return renderRaceDetails(id,esc);}
function skillsView(hero){return renderSkills(hero,{esc,now,attrNames,btn,selected:selectedSkill,selectedPerk});}
function renderVitals(){
 const hero=h(),hud=$("#vital-hud");hud.hidden=!hero||page!=="atlas";
 if(!hero)return;
 const v=vitalsAt(hero,now());
 const survivalHud=$("#survival-hud");survivalHud.hidden=!survivalEnabled(hero);if(!survivalHud.hidden){const markup=survivalMeters(hero,now());if(survivalHud.dataset.rendered!==markup){survivalHud.innerHTML=markup;survivalHud.dataset.rendered=markup;}}
 for(const key of ["magicka","health","stamina"]){
  const max=v["max"+key[0].toUpperCase()+key.slice(1)],bar=$("#vital-"+key),value=Math.floor(v[key]);
  bar.querySelector(".vital-fill").style.width=(v[key]/max*100)+"%";
  setText(bar.parentElement.querySelector(".vital-value"),value+" / "+max);
  bar.setAttribute("aria-valuenow",String(value));bar.setAttribute("aria-valuemax",String(max));
 }
 $("#vital-level").textContent="Уровень "+level(hero.xp);
 $("#sprint-world").disabled=!hero.journey||hero.journey.mode==="carriage"||!!hero.journey.sprint||v.stamina<25||!survivalCanSprint(hero,now());
 const spells=magicState(hero);
 for(const [hand,id] of [["left","light-world"],["right","heal-world"]]){
  const el=$("#"+id),s=spellById(spells[hand]),a=spellAvailability(hero,s,now());
  el.textContent=(hand==="left"?"Л · ":"П · ")+(s?.name||"Свободна");el.title=s?spellCost(hero,s)+" магии · "+a.reason:"Назначь заклинание в меню магии";el.disabled=!s||!a.canCast;
 }
 $("#field").classList.toggle("magic-light",(hero.lightUntil||0)>now());
 $("#field").classList.toggle("magic-guidance",activeMagic(hero,now()).some(e=>e.group==="guidance"));
}
function raceGallery(selected){return renderRaceGallery(selected,esc);}
function updateRace(id){
 const input=$('#account-form select[name="race"]'); if(!input||!races[id])return;
 input.value=String(id);$("#race-info").innerHTML=raceDetails(id);
 for(const card of document.querySelectorAll("[data-race]")){const selected=Number(card.dataset.race)===id;card.classList.toggle("chosen",selected);card.setAttribute("aria-pressed",String(selected));}
}
function show(key){dialog=key;
 if(key.startsWith("site-market:")){const p=localProfile(key.slice(12));if(p?.localMarket&&h())return shell("Местная лавка",localMarketMarkup(h(),p.id,now(),esc,btn),"Торговля");return; }
 if(key.startsWith("side-stories:")){if(!h())return notify("Сначала создай персонажа.",true);const [,hold,status]=key.split(":");return shell("Местные предания",sideStoryDirectory(h(),hold,status,esc,btn),"Побочные истории");}
 if(key==="main-campaign"){if(!h())return notify("Сначала создай персонажа.",true);return shell("Эхо забытых",campaignMarkup(h(),esc,btn),"Основная история");}
 if(key==="prologue")return shell("Пленник без имени",prologueMarkup(newPrologue,esc),"Пролог");
 if(key==="register"&&!validPrologue(newPrologue)){newPrologue=initialPrologue();return show("prologue");}
 if(key==="lore-atlas"||key.startsWith("lore-region:")){if(!h())return notify("Сначала создай персонажа.",true);return shell("История Тамриэля",key==="lore-atlas"?loreAtlas(h(),now(),esc,btn):regionLoreMarkup(h(),key.slice(12),now(),esc,btn),"Хроники");}
 if(key==="enemy-room"){const g=state.enemyPopulation?.room;return shell("Существа в зале",g?enemySiteMarkup(state.enemyPopulation,g.building,esc,btn,h(),now()):"<p>В этом помещении нет сгенерированных противников.</p>","Подземелье");}
 if(key==="enemy-directory")return shell("Противники",enemyDirectory(state.enemyPopulation,esc,btn),"Население мира");
 if(key.startsWith("enemy-site:"))return shell("Местные существа",enemySiteMarkup(state.enemyPopulation,key.slice(11),esc,btn,h(),now()),"Население мира");
 if(key==="housing-directory")return shell("Недвижимость",housingDirectory(h(),esc,btn),"Дома");
 if(key.startsWith("house-collection:")){const kind=key.slice(17);if(Object.hasOwn(houseCollections,kind)&&h())return shell(houseCollections[kind].name,homeCollectionMarkup(h(),kind,now(),esc,btn),"Недвижимость");return;}
 if(key==="location-development")return shell("Новые локации",locationDevelopmentDirectory(h(),esc,btn),"Живой мир");
 const local=key.startsWith("site-info:")?localProfile(key.slice(10)):key.startsWith("settlement:")?localProfile(key.slice(11)):null;
 if(local)return shell(local.place.name,locationDevelopmentMarkup(h(),local,now(),esc,btn),"Локация");
 if(key==="followers-directory"){if(!h())return notify("Сначала создай персонажа.",true);return shell("Спутники",followerDirectory(h(),now(),esc,btn),"Путешествие");}
 if(key==="story-directory"||key.startsWith("story-info:")){if(!h())return notify("Сначала создай персонажа.",true);if(key==="story-directory")return shell("Истории Скайрима",storyDirectory(h(),esc,btn),"Сюжеты");const q=storyById(key.slice(11));if(q)return shell(q.title,storyMarkup(h(),q,now(),esc,btn),"Сюжеты");return;}
 if(key==="road-encounters"||key.startsWith("road-event:")){if(!h())return notify("Сначала создай персонажа.",true);return key==="road-encounters"?shell("Встречи открытого мира",encounterDirectory(h(),state.roadEncounters||[],now(),esc,btn),"Живой мир"):shell("Встреча в пути",encounterMarkup(h(),encounterById(key.slice(11),now()),state.roadEncounters||[],now(),esc,btn),"Живой мир");}
 if(key==="coop-directory"||key.startsWith("coop-trade:")){if(!h())return notify("Сначала создай персонажа.",true);return key==="coop-directory"?shell("Совместная игра",coopMarkup(h(),state.coop,state.visitors,now(),esc,btn),"Multiplayer"):shell("Обмен предметами",tradeMarkup(h(),state.coop,Number(key.slice(11)),state.visitors,now(),esc,btn),"Multiplayer");}
 if(key==="guild-directory"||key==="factions"||key.startsWith("guild-info:")){if(!h())return notify("Сначала создай персонажа.",true);if(key.startsWith("guild-info:")){const g=guildById(key.slice(11));if(g)return shell(g.name,guildMarkup(h(),g,now(),esc,btn),"Гильдии и фракции");return;}return shell("Гильдии и фракции",guildDirectory(h(),now(),esc,btn),"Организации");}
 if(key==="justice-directory"||key.startsWith("justice-guard:")){if(!h())return notify("Сначала создай персонажа.",true);return shell("Правосудие Скайрима",justiceMarkup(h(),now(),esc,btn,key.startsWith("justice-guard:")?key.slice(14):null),"Законы владений");}
 if(key==="lore-library"||key==="bookshelf"){
  if(!h())return notify("Сначала создай персонажа.",true);
  return shell(key==="bookshelf"?"Книжная полка":"Библиотека Скайрима",libraryMarkup(h(),now(),esc,btn,key==="bookshelf"),"Книги и записки");
 }
 if(key.startsWith("book-reader:")){
  const id=key.slice(12),b=loreById(id);if(!b||!h())return;
  return shell(b.title,bookMarkup(h(),id,now(),esc,btn),b.kind==="note"?"Записка":"Чтение");
 }
 if(key==="dungeon-directory"||key.startsWith("dungeon-info:")){
  if(!h())return notify("Сначала создай персонажа.",true);
  if(key==="dungeon-directory")return shell("Подземелья Скайрима",dungeonDirectory(h(),esc,btn),"Исследование");
  const d=dungeonById(key.slice(13));if(d)return shell(d.name,dungeonOverview(h(),d,esc,btn),"Подземелье");return;
 }
 if(key==="craft-directory"||key.startsWith("crafting:")){
  if(!h())return notify("Сначала создай персонажа.",true);
  if(key==="craft-directory")return shell("Ремесленные станции",craftingDirectory(h(),now(),esc,btn),"Ремесло");
  const station=stationById(key.slice(9));if(!station)return;
  if(craftView.station!==station.id)craftView={station:station.id,filter:"all",page:0,selection:null,quantity:1};
  return shell(station.name,craftingMarkup(h(),station.id,now(),esc,btn,craftView.selection,craftView),"Ремесло");
 }if(key==="dragons")return shell("Возвращение драконов",dragonDirectory(h(),now(),esc,btn),"Живой мир");if(key==="wildlife")return shell("Бестиарий Скайрима",wildlifeDirectory(h(),now(),state.wildlife?.nearby||[],esc,btn),"Дикая природа");if(key==="combat"){if(!h())return notify("Сначала создай персонажа.",true);return shell(h().combat?.kind==="enemy"?"Игровая встреча":"Учебные испытания",combatMarkup(h(),state.visitors,now(),esc,btn,state.enemyPopulation?.active),"Боевые навыки");}if(key==="world-events"||key.startsWith("events:"))return eventDialog(key,{hero:h(),now,esc,btn,shell,notify});if(key.startsWith("household:")||key.startsWith("households:"))return householdDialog(key,{now,esc,btn,shell,notify});if(key==="register"||key==="appearance"){if(key==="appearance"&&!h())return notify("Сначала создай персонажа.",true);shell(key==="appearance"?"Внешность":"Создание персонажа",creatorMarkup(key==="appearance"?h():null),"Персонаж");$("#modal").classList.add("creator-modal");renderCreator($("#modal"),esc);return;}if(key==="survival"){if(!h())return notify("Сначала создай персонажа.",true);return survivalDialog(h(),{now,esc,btn,shell});}if(key==="caravan-directory"||key.startsWith("caravan:"))return caravanDialog(key,{now,esc,btn,shell,notify});if(key.startsWith("settlement:"))return settlementDialog(key.slice(11),{hero:h(),now,esc,btn,shell,notify,market:state.market,civilWar:state.civilWar});if(key.startsWith("npc-map:"))return npcMapDialog(key.slice(8),{hero:h(),now,esc,btn,shell,notify,show,roadProgress:state.roadEncounters||[],civilWar:state.civilWar});if(key==="npc-list"||key.startsWith("npc-list:")||key.startsWith("npc:")||key.startsWith("npc-details:")||key.startsWith("npc-quick-view:")||key.startsWith("npc-province:"))return npcDialog(key,{hero:h(),now,esc,btn,shell,notify,show,roadProgress:state.roadEncounters||[],civilWar:state.civilWar});return renderDialog(key,{hero:h(),selected,shell,esc,btn,show,notify,now,atCity,chatScope,chatBody,updateChat,raceDetails,raceGallery,directoryBody,activeShop,marketCategory,marketSearch,marketQuantity,marketItems,civilWar:state.civilWar});}
function updateChat() {
  if (dialog !== "chat") return;
  $("#who").textContent = state.visitors.length
    ? "Сейчас в мире: " +
      state.visitors
        .map((v) => v.name + " (" + (location(v.place)?.name||"В пути") + ")")
        .join(", ")
    : "Сейчас в мире нет путешественников.";
  const log=$(".chat-log"),markup=chatBody();if(log&&log.dataset.rendered!==markup){log.innerHTML=markup;log.dataset.rendered=markup;}
}
function apply(next,token=snapshotGate.token()) {
  if(!snapshotGate.accept(next,token))return;
  const prev = h(),
    changed = JSON.stringify(prev) !== JSON.stringify(next.hero),
    peers = JSON.stringify(state.visitors) !== JSON.stringify(next.visitors);
  const marketChanged=JSON.stringify(state.market)!==JSON.stringify(next.market)||state.climate?.hour!==next.climate?.hour;
  const arrived =
    prev?.journey &&
    !next.hero?.journey &&
    next.hero && (!prev.journey.to || currentLocation(next.hero)?.id === prev.journey.to);
  if(prev?.name!==next.hero?.name){mobilePanes=defaultMobilePanes();resetTrade();clearWindowTools();inventoryQuery="";inventorySort="name";inventorySelected=null;journalState=defaultJournalState();magicUI=defaultMagicState();selectedSkill="restoration";selectedPerk=null;if(!next.hero)setCross(false);}
  const roadChanged=JSON.stringify(state.roadEncounters)!==JSON.stringify(next.roadEncounters);
  const coopChanged=JSON.stringify(state.coop)!==JSON.stringify(next.coop);
  const warChanged=state.civilWar?.revision!==next.civilWar?.revision;
  state = next;
  if(prev?.name!==next.hero?.name){lastWildlifeEncounter=null;lastWildlifeNotice=-Infinity;lastRoadNotice=null;}
  const encounter=next.wildlife?.encounter;
  if(!activeMagic(next.hero,next.now).some(e=>e.group==="calm")&&encounter&&encounter.id!==lastWildlifeEncounter&&next.now-lastWildlifeNotice>=20000&&!titleOpen){notify("Встреча в пути: "+encounter.name);lastWildlifeNotice=next.now;}
  lastWildlifeEncounter=encounter?.id||null;
  const road=nearbyRoadEncounters(next.hero,next.now).find(e=>!encounterRecord(next.hero,e.id));
  if(road&&road.id!==lastRoadNotice&&!titleOpen){notify("Дорожная встреча: "+road.title);lastRoadNotice=road.id;}
  delta = next.now - Date.now();
  connected = true;
  titleReady=true;titleFailed=false;
  if(!prev&&h()){selected=currentLocation(h())?.id||h().place;focusPoint(worldPosition(h(),now()));}
  if (arrived) {
    const destination=currentLocation(h());
    if(destination)selected=destination.id;
    notify(destination?"Прибытие в "+destination.name:"Путь завершён");
  }
  renderHeader();
  if (changed || peers || arrived || warChanged) {
    if(page==="atlas")renderMap();
    if (page !== "atlas" && (page!=="inventory"||changed)) other();
  }
  updateChat();
  if($("#modal").open&&!waiting&&h()&&(roadChanged||changed)&&(dialog==="road-encounters"||dialog.startsWith("road-event:")))show(dialog);
  if(dialog==="coop-directory"&&$("#modal").open&&(coopChanged||changed||peers)&&!$("#modal form :focus")&&!waiting&&h())show("coop-directory");
  if($("#modal").open&&!waiting&&(dialog==="enemy-room"||dialog==="enemy-directory"||dialog.startsWith("enemy-site:"))&&!$("#modal :focus"))show(dialog);
  if(dialog==="combat"&&$( "#modal").open&&h()&&(changed||peers||h().combat?.shared))show("combat");
  if(dialog==="market"&&$("#modal").open&&(marketChanged||changed))updateMarketResults();
  if(page==="atlas"&&!document.hidden)drawPlayers();
  if(!document.hidden)renderVitals();
}
async function refresh() {
  const token=snapshotGate.token();
  apply(await request("world"),token);
}
async function action(type, extra = {}) {
  await request("action", { type, ...extra });
  try{await refresh();}catch(e){const error=Error("Действие выполнено сервером, но обновить данные не удалось. Не повторяй его до восстановления связи.");error.status=e.status;throw error;}
}
async function dispatch(key) {
 if(key.startsWith("site-market:"))return show(key);
 if(key.startsWith("site-trade:")){const [,place,item,mode]=key.split(":");await action("site-trade",{place,item,mode,quantity:1});return show("site-market:"+place);}
 if(key==="prologue-start"){newPrologue=initialPrologue();return show("prologue");}
 if(key.startsWith("prologue-choice:")){const next=advancePrologue(newPrologue,key.slice(16));if(!next)return;newPrologue=next;return show(next.step===4?"register":"prologue");}
 if(key.startsWith("civil-war-local:")){const data=await request("civil-war");dialog=key;return shell("Жизнь владения",provinceLocalMarkup(h(),data,key.slice(16),now(),esc,btn),"Местные дела");}
 if(key==="civil-war"||key.startsWith("civil-war:")){const data=await request("civil-war");dialog=key;return shell("Гражданская война",civilWarMarkup(h(),data,key.split(":")[1],now(),esc,btn),"Кампания Скайрима");}
 if(key.startsWith("war-audience:")||key.startsWith("war-npc-audience:")){const [,officer,topic]=key.split(":");const reply=await request("civil-war",{type:"audience",officer,topic,source:key.startsWith("war-npc-audience:")?"npc":"desk"});dialog=key;return shell(reply.name,audienceMarkup(reply,esc,btn),"Штаб гражданской кампании");}
 if(key.startsWith("civil-war-chapter:")){await request("civil-war",{type:"chapter",chapter:key.slice("civil-war-chapter:".length)});await refresh();return dispatch("civil-war");}
 if(key.startsWith("civil-war-mission:")){const [,hold,mission,place]=key.split(":");await request("civil-war",{type:"mission",hold,mission,...(place?{place}:{})});await refresh();return dispatch(place?"civil-war-local:"+place:"civil-war:"+hold);}
 if(key.startsWith("enemy-claim:")){await action("combat-shared-claim",{enemy:key.slice(12)});return show("combat");}
 if(key.startsWith("enemy-challenge:")){await action("combat-enemy-start",{enemy:key.slice(16)});return show("combat");}
 if(key==="enemy-room"||key==="enemy-directory"||key.startsWith("enemy-site:"))return show(key);
 if(key==="housing-directory"||key.startsWith("house-collection:"))return show(key);
 if(key.startsWith("house-style:")){await action("house-style",{style:key.slice(12)});return show("housing");}
 if(key.startsWith("house-store:")||key.startsWith("house-retrieve:")){const [type,collection,item]=key.split(":");await action(type,{collection,item,quantity:1});return show("house-collection:"+collection);}
 if(key==="location-development"||key.startsWith("site-info:"))return show(key);
 if(key==="followers-directory")return show(key);
 if(key.startsWith("follower-")){
  const [type,id,item,quantity]=key.split(":");await action(type,{id,...(item===undefined?{}:{item,quantity:Number(quantity)})});return show("followers-directory");
 }
 if(key==="lore-atlas"||key.startsWith("lore-region:"))return show(key);
 if(key.startsWith("side-stories:")||key==="main-campaign"||key==="story-directory"||key.startsWith("story-info:"))return show(key);
 if(key.startsWith("story-start:")||key.startsWith("story-advance:")){
  const [type,quest,stage,choice]=key.split(":");
  await action(type,{quest,...(stage===undefined?{}:{stage:Number(stage)}),...(choice===undefined?{}:{choice})});
  return show("story-info:"+quest);
 }
 if(key==="road-encounters"||key.startsWith("road-event:"))return show(key);
 if(key.startsWith("road-event-")){
  const [type,id]=key.split(":");const e=encounterById(id,now());if(!e)return notify("Встреча завершилась.",true);
  if(type==="road-event-focus"){close();go("atlas");focusPoint(e.position,6);return;}
  if(type==="road-event-walk"){await action("walk",{point:e.position});close();go("atlas");focusPoint(e.position,6);return;}
  if(type==="road-event-stop"){await action("stop");return show("road-event:"+id);}
  if(type==="road-event-act")await action("road-encounter",{encounter:id});
  else if(type==="road-event-contribute"||type==="road-event-claim"){await request("road-encounter",{type:type==="road-event-claim"?"claim":"contribute",encounter:id});await refresh();}
  else return;
  return show("road-event:"+id);
 }
 if(key==="coop-directory"||key.startsWith("coop-trade:"))return show(key);
 if(key.startsWith("coop:")){
  const [,type,arg,value]=key.split(":");const extra=["party-invite","friend-invite","friend-remove","party-kick","party-lead"].includes(type)?{target:Number(arg)}:type==="ready-answer"?{id:arg,ready:value==="1"}:arg?{id:arg}:{};
  await request("coop",{type,...extra});await refresh();return show("coop-directory");
 }
 if(key==="guild-directory"||key==="factions"||key.startsWith("guild-info:"))return show(key);
 if(key.startsWith("guild-approach:")){const g=guildById(key.slice(15));if(!g||interiorRoom(h())?.guild!==g.id)return;await action("interior-approach",{object:"guild-desk"});close();go("atlas");notify("Подходишь к представителю");return;}
 if(["guild-join:","guild-accept:","guild-report:","guild-complete:"].some(prefix=>key.startsWith(prefix))){const [type,id]=key.split(":");await action(type,{guild:id});notify(type==="guild-join"?"Членство подтверждено":type==="guild-accept"?"Задание принято":type==="guild-report"?"Отметка записана":"Глава завершена");return show("guild-info:"+id);}
 if(key==="justice-directory"||key.startsWith("justice-guard:"))return show(key);
 if(key==="justice-approach"){await action("interior-approach",{object:"desk"});close();go("atlas");notify("Подойди к управителю, затем открой реестр правосудия.");return;}
 if(key.startsWith("justice-return:")){await action("justice-return",{item:key.slice(15)});notify("Книга возвращена");return show("justice-directory");}
 if(key.startsWith("justice-pay:")||key.startsWith("justice-serve:")){const [type,hold,npc]=key.split(":");await action(type,{hold,...(npc==="desk"?{}:{npc})});if(type==="justice-serve"){close();go("atlas");interiorView.render(true);return;}notify("Штраф оплачен");return show(npc==="desk"?"justice-directory":"justice-guard:"+npc);}
 if(key==="justice-release"){await action("justice-release");close();go("atlas");interiorView.render(true);notify("Игровой срок завершён");return;}
 if(key==="lore-library"||key==="bookshelf")return show(key);
 if(key.startsWith("readbook-")||key.startsWith("book-open:")){
  const id=key.slice(key.startsWith("readbook-")?9:10);if(!loreById(id))return;await action("book-open",{item:id});return show("book-reader:"+id);
 }
 if(key.startsWith("book-page:")){
  const [,id,p]=key.split(":");await action("book-page",{item:id,page:Number(p)});return show("book-reader:"+id);
 }
 if(key.startsWith("book-take:")){
  const id=key.slice(10),loan=archiveHold(h(),now());await action("book-take",{item:id});notify(loan?"Архивная книга выдана на 5 минут":"Книга добавлена в инвентарь");return show("book-reader:"+id);
 }
 if(key==="dungeon-directory"||key.startsWith("dungeon-info:"))return show(key);
 if(key.startsWith("dungeon-focus:")){const d=dungeonById(key.slice(14));if(!d)return;close();go("atlas");focusPoint(d.floors[0].door,8);return;}
 if(key.startsWith("dungeon-enter:")){await action("dungeon-enter",{dungeon:key.slice(14)});close();go("atlas");interiorView.render(true);return;}
 if(key==="craft-directory"||key.startsWith("crafting:"))return show(key);
 if(key.startsWith("craft-filter:")){const [,station,filter,page]=key.split(":");craftView={station,filter,page:Number(page),selection:null,quantity:1};return show("crafting:"+station);}
 if(key.startsWith("craft-select:")){const [,station,item,option]=key.split(":");craftView={...craftView,station,selection:item+":"+option,quantity:1};return show("crafting:"+station);}
 if(key.startsWith("craft-batch:")){const [,station,item,option,quantity]=key.split(":");craftView={...craftView,station,selection:item+":"+option,quantity:Number(quantity)};return show("crafting:"+station);}
 if(key.startsWith("craft-execute:")){const [,station,item,option,quantity]=key.split(":");await action("craft-station",{station,item,option:option==="none"?null:option,quantity:quantity===undefined?1:Number(quantity)});craftView={...craftView,quantity:1};show("crafting:"+station);notify("Ремесленное действие завершено");return;}
 if(key.startsWith("craft-remove:")){await action("craft-reset",{item:key.slice(13)});notify("Улучшения сняты");return show("crafting:enchanting");}
  if(key==="wildlife"||key==="dragons")return show(key);
  if(key.startsWith("dragon-observe:")){await action("dragon-observe",{id:key.slice("dragon-observe:".length)});notify("Наблюдение записано");return show("dragons");}
  if(key.startsWith("wildlife-habitat:")){const id=key.slice(17),area=habitatById(id);if(!area)return;dialog=key;return shell(area.name,habitatMarkup(id,esc,btn),"Место обитания");}
  if(key.startsWith("wildlife-detail:")){const id=key.slice(16),w=wildlifeById(id);if(!w)return;dialog=key;return shell(speciesById(w.species).name,creatureMarkup(id,now(),state.wildlife?.nearby||[],esc,btn),"Дикая природа");}
  if(key.startsWith("enemy-focus:")){const g=state.enemyPopulation?.nearby?.find(g=>g.site===key.slice(12));if(g){close();go("atlas");focusPoint(g.position,8);}return;}
  if(key.startsWith("wildlife-focus:")){const area=habitatById(key.slice(15));if(area){close();go("atlas");focusPoint(area,8);}return;}
  if(key.startsWith("wildlife-observe:")){await action("wildlife-observe",{id:key.slice(17)});notify("Наблюдение записано");return show("wildlife");}
  if(key==="combat")return show(key);
  if(key.startsWith("combat-spell:")){await action("spell-cast",{hand:key.slice(13)});return show("combat");}
  if(key.startsWith("combat-")){const [type,trial]=key.split(":");await action(type,trial?{trial}:{});return show("combat");}
  if(key==="interior-return"){close();go("atlas");return;}
  if(key.startsWith("buildings:")){const id=key.slice(10);if(!location(id))return;dialog=key;return shell("Здания · "+location(id).name,buildingDirectory(id,h(),now(),esc,btn),"Поселение");}
  if(key.startsWith("building:")){const b=buildingById(key.slice(9));if(!b)return;dialog=key;return shell(b.name,buildingDetails(b,h(),now(),esc,btn),"Дверь");}
  if(key.startsWith("building-focus:")){const b=buildingById(key.slice(15));if(!b)return;close();go("atlas");focusPoint(b.door,10);return;}
  if(key.startsWith("building-approach:")){const b=buildingById(key.slice(18));if(!b)return;await action("walk",{point:b.door});close();go("atlas");focusPoint(b.door,10);notify("Подходишь к двери");return;}
  if(key.startsWith("building-enter:")){await action("interior-enter",{building:key.slice(15)});close();go("atlas");interiorView.render(true);return;}
  if(key.startsWith("interior-object:")){const hero=h(),b=interiorRoom(hero),o=b&&objectsFor(b).find(o=>o.id===key.slice(16));if(!o)return;
   if(!objectNear(hero,o,now())){await action("interior-approach",{object:o.id});notify("Подходишь: "+o.name);return;}
   if(o.action.startsWith("dungeon-")){
    const type=o.action.startsWith("dungeon-rune:")?"dungeon-rune":o.action;
    if(type==="dungeon-inspect"){notify(o.name);return;}
    await action(type,{object:o.id});interiorView.render(true);
    if(type==="dungeon-clue")return shell("Каменная надпись",dungeonClue(b,esc,btn),"Древние руны");
    if(type==="dungeon-rune"){const p=dungeonProgress(h(),b);notify(p.solved?"Печать открыта":p.step?"Руна активирована: "+p.step+"/3":"Последовательность сброшена");}
    if(type==="dungeon-chest")notify("Сокровища получены");
    return;
   }
   if(o.action==="house-library"||o.action==="house-display")return show("house-collection:"+o.action.slice(6));
   if(o.action==="site-market")return show("site-market:"+b.place);
   if(o.action==="site-record"){await action("site-record");const p=localProfile(b.place);return shell(p.record,"<p>"+esc(localRecordText(p))+"</p>"+btn("Сведения о месте","site-info:"+p.id),"Местная летопись");}
   if(o.action==="justice-release")return dispatch("justice-release");
   if(o.action==="exit"){await action("interior-exit");close();go("atlas");focusPoint(worldPosition(h(),now()),10);return;}
   if(o.action==="sit"||o.action==="inspect"){await action("interior-use",{object:o.id});notify(o.action==="sit"?"Герой сел":"Осмотрено: "+o.name);return;}
   if(o.action==="rest-inn"||o.action==="rest-home"){await action("rest",{home:o.action==="rest-home"});notify("Силы восстановлены");return;}
   if(o.action==="development")return dispatch("development:"+b.place);
   if(o.action==="inn"){activeShop="inn";resetTrade();return show("market");}
   if(o.action==="shop-local"){activeShop="local";resetTrade();return show("market");}
   return show(o.action);
  }
  if(key==="cross-toggle"){setCross(!crossOpen);return;}
  if(key==="cross-close"){setCross(false);return;}
  if(key==="cross-system"){setCross(false);journalState.tab="system";go("journal");return;}
  if(key.startsWith("magic-category:")){const id=key.slice(15);if(magicCategories.some(([k])=>k===id)){magicUI.category=id;magicUI.selected=null;mobilePanes.magic=mobilePaneFor("magic",["effects","powers","shouts"].includes(id)?id:"category");other();}return;}
  if(key.startsWith("magic-select:")){const id=key.slice(13);if(magicSelection(h(),magicUI).items.some(s=>s.id===id)){magicUI.selected=id;mobilePanes.magic=mobilePaneFor("magic","spell");other();}return;}
  if(key.startsWith("magic-learn:")){await action("spell-learn",{spell:key.slice(12)});other();return;}
  if(key.startsWith("magic-equip:")){const [,hand,id]=key.split(":");await action("spell-equip",{hand,spell:id==="none"?null:id});other();return;}
  if(key.startsWith("magic-cast:")){await action("spell-cast",{hand:key.slice(11)});notify("Заклинание применено");other();return;}
  if(key==="skill-prev"||key==="skill-next"){const i=allSkills.findIndex(([id])=>id===selectedSkill);selectedSkill=allSkills[(i+(key==="skill-prev"?17:1))%18][0];selectedPerk=null;other();return;}
  if(key.startsWith("skill-select:")){const id=key.slice(13);if(allSkills.some(([k])=>k===id)){selectedSkill=id;selectedPerk=null;other();}return;}
  if(key.startsWith("perk-select:")){const p=perkById(key.slice(12));if(p?.skill===selectedSkill){selectedPerk=p.id;other();}return;}
  if(key.startsWith("perk-unlock:")){await action("perk-unlock",{perk:key.slice(12)});other();notify("Способность изучена");return;}
  if(key==="overheard-log"){return shell("Услышанные разговоры",conversationLog(encounterHud.history(),esc,btn),"Живой мир");}
  if(journalAction(key))return;
  if (key === "close") return close();
  if(key==="title-return"){close();networkAfterLogin=false;setTitle(true);return;}
  if(key==="title-retry"){titleFailed=false;titleSync();try{await refresh();connect();}catch(e){titleFailed=true;connected=false;titleSync();throw e;}return;}
  if(key==="title-continue"){if(!h()||!titleReady)return;setTitle(false);return;}
  if(key==="title-new"){networkAfterLogin=false;newPrologue=initialPrologue();if(h()){shell("Новый герой","<p>Текущий персонаж останется на сервере. Для нового героя выбери другое имя и пароль. Вернуться к прежнему можно через загрузку героя.</p><div class=\"dlg-actions\">"+btn("Начать пролог","prologue-start","btn")+btn("Отмена","close")+"</div>","Новая игра");return;}return show("register");}
  if(key==="title-load"){networkAfterLogin=false;newPrologue=initialPrologue();return show("login");}
  if(key==="title-network"){if(h()){setTitle(false);return show("chat");}networkAfterLogin=true;return show("login");}
  if(key==="title-settings"){menuOpen=false;syncMenu();return settingsDialog();}
  if(key==="title-defaults"){persistPreferences({...DEFAULT_SETTINGS});return settingsDialog();}
  if(key==="release-info"){return shell("Skyrim Online · "+GAME_STAGE,releaseMarkup(esc,btn),"Вторая альфа");}
  if(key==="title-credits"){return shell("Авторы",'<div class="title-credits"><h3>Skyrim Online</h3><p>Независимый браузерный фан-проект. Разработка — команда проекта Skyrim Online.</p><p>По мотивам The Elder Scrolls V: Skyrim, созданной Bethesda Game Studios. Проект не является официальным продуктом Bethesda.</p><p>Карта: <a href="https://skyrimmap.com/about" target="_blank" rel="noopener noreferrer">UESP / Skyrim Map</a>. Эмблема и интерфейс созданы для браузерной адаптации.</p><p>Версия '+GAME_VERSION+'</p></div>',"Хроники Тамриэля");}
  if(key==="title-fullscreen"){return toggleFullscreen();}
  if(key==="title-logout"){if(!h())return;return shell("Выйти из аккаунта?","<p>Герой останется сохранённым на сервере. Для возвращения понадобится войти снова.</p><div class=\"dlg-actions\">"+btn("Выйти","logout","btn")+btn("Отмена","close")+"</div>","Skyrim Online");}
  if(key==="close-location"){locationOpen=false;syncLocationPanel();return;}
  if(key==="game-menu"){menuOpen=!menuOpen;syncMenu();if(menuOpen)$("#game-menu [data-do=game-menu]")?.focus({preventScroll:true});else $("#menu-toggle").focus({preventScroll:true});return;}
  if(menuOpen){menuOpen=false;syncMenu();}
  if(key==="world-directory"||key==="world-events"||key.startsWith("events:"))return show(key);
  if(key==="carriage-menu"){if(!h())return show("register");dialog=key;return shell("Извозчик",carriageMarkup(h(),now(),esc,btn),"Путешествие");}
  if(key.startsWith("carriage-ride:")){if(!h())return show("register");await action("carriage",{to:key.slice(14)});close();go("atlas");locationOpen=false;syncLocationPanel();notify("Повозка отправилась в путь");return;}
  if(key.startsWith("road-sign:")){const id=key.slice(10),body=signpostMarkup(id,h(),now(),esc,btn);if(body){dialog=key;return shell("Дорожный указатель",body,"Дороги Скайрима");}return;}
  if(key.startsWith("road-focus:")){const p=roadJunctions.find(p=>p.id===key.slice(11));if(p){close();go("atlas");focusPoint(p,3);}return;}
  if(key.startsWith("road-go:")){if(!h())return show("register");await action("road-waypoint",{to:key.slice(8)});close();go("atlas");locationOpen=false;syncLocationPanel();notify("Путь к перекрёстку начался");return;}
  if(key.startsWith("development:")){const place=key.slice(12);const data=await request("development?place="+encodeURIComponent(place));dialog=key;return shell("Дела поселения",developmentMarkup(data,h(),now(),esc,btn),"Помощь жителям");}
  if(key==="development-donate"||key.startsWith("development-project:")){const place=currentLocation(h())?.id;if(!place)return notify("Сначала прибудь в поселение.",true);await action(key==="development-donate"?"settlement-donate":"settlement-project",{project:key.split(":")[1]});notify("Вклад в поселение принят");return dispatch("development:"+place);}
  if(key.startsWith("merchant-invest:")){await action("merchant-invest",{shop:key.slice(16)});show("market");notify("Вложение принято");return;}
  if(key.startsWith("house-furnish:")){await action("house-furnish",{plan:key.slice(14)});show("housing");notify("Дом обустроен");return;}
  if(key==="settlements-directory"){const data=await request("settlements");dialog=key;return shell("Поселения Скайрима",communityDirectoryMarkup(data,esc,btn),"Живой мир");}
  if(key.startsWith("settlement:")){const id=key.slice(11),life=await request("settlement-life?place="+encodeURIComponent(id));dialog=key;return settlementDialog(id,{hero:h(),now,esc,btn,shell,notify,market:state.market,life});}
  if(key==="world-simulation"){const data=await request("simulation");dialog=key;return shell("Состояние мира",simulationMarkup(data,esc,btn),"Хроники Скайрима");}
  if(key.startsWith("caravan-locate:")){const c=caravanById(key.slice(15));if(!c)return;close();go("atlas");focusPoint(caravanMotion(c,now()).position);return;}
  if(key==="caravan-directory"||key.startsWith("caravan:"))return show(key);
  if(key.startsWith("npc-locate:")){const npc=npcById(key.slice(11));if(!npc)return;close();go("atlas");const m=npcMotion(npc,now());focusPoint(m.interior?buildingById(m.interior.building).door:m.position,8);return;}
  if(key.startsWith("npc-focus:")){const id=key.slice(10);if(!location(id))return;close();selected=id;go("atlas");focusSelected(10);return;}
  if(key.startsWith("household-locate:")){const home=householdById(key.slice(17));if(!home)return;close();go("atlas");focusPoint(npcAnchors(home.members[0]).home,10);return;}
  if(key.startsWith("household:")||key.startsWith("households:")||key.startsWith("npc-map:")||key.startsWith("settlement:"))return show(key);
  if(key.startsWith("locate:")){const id=key.slice(7);if(!location(id))return;close();selected=id;go("atlas");locationOpen=true;syncLocationPanel();focusSelected(2);return;}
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
  if(key==="survival"||key==="appearance")return show(key);
  if(key.startsWith("event-accept:")||key.startsWith("event-deliver:")){const [type,event]=key.split(":");await action(type,{event});show("events:"+event.split("~")[0]);if(type==="event-deliver")notify("Поручение выполнено. Награда получена!");return;}
  if(key==="survival-toggle"){await action("survival-mode",{enabled:!survivalEnabled(hero)});return show("survival");}
  if(key==="survival-camp"){await action("camp-rest");return show("survival");}
  if(key.startsWith("survival-food:")){await action("consume",{item:key.slice(14)});return show("survival");}
  if(key==="nearby-talk"){const e=nearbyResidents(hero,now(),TALK_RADIUS)[0];if(!e)return notify("Рядом нет свободного жителя.",true);return dispatch("npc-interact:"+e.npc.id);}
  if(key.startsWith("npc-interact:")){const id=key.slice(13),npc=npcById(id);if(!npc)return;const s=interactionState(hero,npc,now());if(hero.interior&&s.canApproach){await action("interior-npc",{npc:id});return;}if(!s.near)return show("npc-map:"+id);if(hero.interior&&interiorMoving(hero,now()))await action("interior-stop");if(hero.journey){if(hero.journey.end>now())await action("stop");else await refresh();}return show("npc-map:"+id);}
  if(key.startsWith("npc-approach:")){const id=key.slice(13);await action(hero.interior?"interior-npc":"approach-npc",{npc:id});close();go("atlas");locationOpen=false;syncLocationPanel();if(!h().interior)focusPoint(worldPosition(h(),now()),10);notify("Подходишь к жителю");return;}
  if(key==="npc-list"||key.startsWith("npc-list:")||key.startsWith("npc:")||key.startsWith("npc-details:")||key.startsWith("npc-quick-view:")||key.startsWith("npc-province:"))return show(key);
  if(["npc-talk:","npc-accept:","npc-deliver:","npc-dialogue:"].some(prefix=>key.startsWith(prefix))){const [type,npc,topic]=key.split(":");await action(type,{npc,topic,choice:topic});show((type==="npc-talk"?"npc-quick-view:":"npc:")+npc);if(type==="npc-deliver")notify("Просьба выполнена. Доверие выросло!");return;}
  if(key.startsWith("favorite:")){await action("favorite",{item:key.slice(9)});redrawInventory();return;}
  if(key.startsWith("discard:")){const id=key.slice(8);if(!canDiscard(hero,id))return notify("Сначала сними предмет.",true);shell("Бросить предмет?", "<p>"+esc(itemName(id))+" × 1. Предмет будет удалён из сумки.</p><div class=\"dlg-actions\">"+btn("Бросить","discard-confirm:"+id,"btn")+btn("Отмена","close")+"</div>","Инвентарь");return;}
  if(key.startsWith("discard-confirm:")){await action("discard",{item:key.slice(16)});close();redrawInventory();return;}
  if(key==="site-work"||key==="site-survey"||key.startsWith("guardian:")){const p=site(currentLocation(hero)?.id);if(!p)return notify("Сначала доберись до места.",true);await action(key==="site-work"?"site-work":key==="site-survey"?"survey":"guardian",{site:p.id,guardian:key.split(":")[1]});show("world-site");notify("Действие выполнено");return;}
  if(key.startsWith("shop-")){if(!atCity(hero))return notify("Сначала доберись до города.",true);const room=interiorRoom(hero),shop=key.slice(5);if(room&&!(room.kind==="shop"&&shop==="local"||room.kind==="inn"&&shop==="inn"))return notify("Здесь другой торговец.",true);activeShop=shop;resetTrade();return show("market");}
  if(key==="rest-inn"||key==="rest-home"){await action("rest",{home:key==="rest-home"});show(key==="rest-home"?"housing":"inn");notify("Силы восстановлены");return;}
  if(key==="house-buy"){await action("house-buy");show("housing");notify("Дом приобретён");return;}
  if(key.startsWith("train-")){await action("train",{skill:key.slice(6)});show("trainers");return;}
  if(key.startsWith("attribute-")){await action("attribute",{stat:key.slice(10)});other();return;}
  if(key.startsWith("readtome-")){await action("read-tome",{item:key.slice(9)});notify("Заклинание изучено");other();return;}
  if(["equip-","unequip-","consume-","deposit-","withdraw-"].some(p=>key.startsWith(p))){const [type,item]=key.split("-");await action(type,{item});if(type==="deposit"||type==="withdraw")show("housing");else other();return;}
  if(key==="heal-world"){const s=spellById(magicState(h()).right);await action("spell-cast",{hand:"right"});notify(s?.name||"Заклинание применено");return;}
  if(key==="sprint-world"){await action("sprint");return;}
  if(key==="light-world"){const s=spellById(magicState(h()).left);await action("spell-cast",{hand:"left"});notify(s?.name||"Заклинание применено");return;}
  if(key==="stop-walk"){if(hero.interior&&interiorMoving(hero,now()))await action("interior-stop");else if(hero.journey)await action("stop");return;}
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
  if(key.startsWith("trade-category:")){const [,mode,category]=key.split(":");if(["buy","sell"].includes(mode)&&Object.hasOwn(tradeCategories,category)){tradeView={...tradeView,mode,category,query:"",page:0,selected:null,quantity:1,pane:"list"};updateMarketResults(true);}return;}
  if(key.startsWith("trade-select:")){tradeView={...tradeView,selected:key.slice(13),quantity:1,pane:"detail"};updateMarketResults();return;}
  if(key.startsWith("trade-page:")){tradeView={...tradeView,page:Number(key.slice(11)),selected:null,quantity:1,pane:"list"};updateMarketResults(true);return;}
  if(key.startsWith("trade-pane:")){tradeView={...tradeView,pane:key.endsWith(":detail")?"detail":"list"};updateMarketResults();return;}
  if (key.startsWith("buy-") || key.startsWith("sell-")) {
    const [type, item] = key.split("-");
    const control=$("#market-results .trade-action");
    if(dialog!=="market"||!control||control.disabled||control.dataset.do!==key)return;
    await action(type, { item, shop:activeShop, quantity:Number($("#trade-quantity")?.value||1),expectedPrice:Number(control.dataset.unitPrice) });
    if(dialog==="market")updateMarketResults();
    return;
  }
  if (key === "logout") {
    await request("logout", {});
    chatScope = "global";
    snapshotGate.reset();connect();
    await refresh();
    go("atlas");
    close();setTitle(true);
    notify("Выход выполнен");
  }
}
async function run(fn) {
  if (waiting) return;
  waiting = true;
  try {
    if($("#form-error"))$("#form-error").textContent="";
    await fn();
  } catch (e) {
    if(e.status===409)await refresh().catch(()=>{});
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
  if(b.dataset.mobilePaneChoice&&Object.hasOwn(mobilePanes,page)){mobilePanes[page]=mobilePaneFor(page,b.dataset.mobilePaneChoice);updateMobilePane($("#other"),mobilePanes[page]);return;}
  if(b.dataset.gameGroup){const group=b.dataset.gameGroup;setDirectory(directoryOpen===group?null:group);return;}
  if(b.hasAttribute("data-game-close")){setDirectory(null,true);return;}
  if(b.closest("#game-directory"))setDirectory(null,true);
  if(creatorClick(b,$("#modal"),esc))return;
  if(b.dataset.invCategory){inventoryCategory=b.dataset.invCategory;inventorySelected=null;mobilePanes.inventory="list";redrawInventory();return;}
  if(b.dataset.invItem){const id=b.dataset.invItem;inventorySelected=id;mobilePanes.inventory=mobilePaneFor("inventory","item");redrawInventory();return;}
  if(b.dataset.race!==undefined){updateRace(Number(b.dataset.race));return;}
  if (b.dataset.city) return choose(b.dataset.city);
  if (b.dataset.nav) return go(b.dataset.nav);
  if (b.dataset.do) run(() => dispatch(b.dataset.do));
});
document.addEventListener("pointerdown",e=>{if(directoryOpen&&!e.target.closest("#game-bar,#game-directory"))setDirectory();});
$("#cross-menu").innerHTML=crossMenuMarkup();
$("#cross-menu").addEventListener("pointerover",e=>{const b=e.target.closest("[data-cross-choice]");if(b){crossSelected=b.dataset.crossChoice;updateCrossMenu($("#cross-menu"),h(),now(),crossSelected);}});
$("#cross-menu").addEventListener("focusin",e=>{const b=e.target.closest("[data-cross-choice]");if(b){crossSelected=b.dataset.crossChoice;updateCrossMenu($("#cross-menu"),h(),now(),crossSelected);}});
document.addEventListener("keydown",crossKey,true);
 document.addEventListener("keydown",e=>{
  if(!$("#modal").open||!dialog.startsWith("book-reader:")||e.repeat||e.ctrlKey||e.altKey||e.metaKey||e.target.closest?.("input,textarea,select"))return;
  const reader=$("#modal .lore-reader"),id=reader?.dataset.loreId,p=Number(reader?.dataset.lorePage),b=loreById(id);
  if(!b)return;
  if(e.key==="ArrowLeft"||e.key==="ArrowRight"){
   const next=p+(e.key==="ArrowLeft"?-2:2);if(next>=0&&next<b.pages.length){e.preventDefault();run(()=>dispatch("book-page:"+id+":"+next));}
  }else if(["e","у"].includes(e.key.toLowerCase())&&reader.querySelector('[data-do="book-take:'+id+'"]')){e.preventDefault();run(()=>dispatch("book-take:"+id));}
 });
document.addEventListener("keydown",e=>{if(page!=="skills"||crossOpen||titleOpen||$("#modal").open||e.target.closest?.("input,textarea,select")||!["ArrowLeft","ArrowRight"].includes(e.key))return;e.preventDefault();run(()=>dispatch(e.key==="ArrowLeft"?"skill-prev":"skill-next"));});
document.addEventListener("keydown",e=>{
 if(dialog!=="combat"||!$("#modal").open||waiting||!isRealtime(h()?.combat)||h().combat.status!=="active"||e.repeat||e.ctrlKey||e.altKey||e.metaKey||e.target.closest?.("input,textarea,select"))return;
 const key={"1":"combat-strike","2":"combat-power","3":"combat-guard","4":"combat-recover"}[e.key];if(!key)return;
 const b=$("#modal [data-do='"+key+"']:not(:disabled)");if(b){e.preventDefault();b.click();}
});
document.addEventListener("keydown",inventoryKey);
document.addEventListener("keydown",e=>{
 if(dialog!=="market"||!$("#modal").open||waiting||e.ctrlKey||e.altKey||e.metaKey||e.target.closest?.("input,textarea,select")||e.repeat)return;
 const root=$("#market-results");if(!root)return;
 if(e.key==="ArrowDown"||e.key==="ArrowUp"){const rows=[...root.querySelectorAll(".trade-list .tes-item")];if(!rows.length)return;e.preventDefault();const i=rows.findIndex(b=>b.classList.contains("selected")),next=rows[Math.max(0,Math.min(rows.length-1,i+(e.key==="ArrowDown"?1:-1)))];tradeView={...tradeView,selected:next.dataset.do.slice(13),quantity:1};updateMarketResults();const b=root.querySelector(".trade-list .tes-item.selected");b?.focus({preventScroll:true});b?.scrollIntoView({block:"nearest"});}
 else if(["e","у"].includes(e.key.toLowerCase())){const b=root.querySelector(".trade-action:not(:disabled)");if(b){e.preventDefault();b.click();}}
 else if(e.key==="Escape"){e.preventDefault();close();}
});
document.addEventListener("keydown",journalKey);
document.addEventListener("keydown",e=>{
 if(!titleOpen||$("#modal").open||e.altKey||e.ctrlKey||e.metaKey||e.target.closest?.("input,textarea,select"))return;
 const list=$$("#title-nav button:not(:disabled)"),focused=list.indexOf(document.activeElement),index=focused>=0?focused:list.findIndex(b=>b.classList.contains("chosen"));
 if(["ArrowDown","ArrowUp","Home","End"].includes(e.key)){e.preventDefault();titleTouched=true;pickTitle(list[titleMenuIndex(list.length,index,e.key)],true);}
 else if(e.key==="Enter"&&!e.repeat&&!document.activeElement?.closest("button")){e.preventDefault();list[titleMenuIndex(list.length,index,"Enter")]?.click();}
});
$("#title-nav").addEventListener("focusin",e=>{const target=e.target.closest("button:not(:disabled)");if(target){titleTouched=true;pickTitle(target);}});
$("#title-nav").addEventListener("click",e=>{const target=e.target.closest("button:not(:disabled)");if(target){titleTouched=true;pickTitle(target);}});
document.addEventListener("submit", (e) => {
  e.preventDefault();
  const f = e.target,
    data = new FormData(f);
  run(async () => {
    if(f.id==="coop-trade-form"){
      await request("coop",{type:"trade-offer",target:Number(data.get("target")),give:data.get("give"),giveQty:Number(data.get("giveQty")),want:data.get("want"),wantQty:Number(data.get("wantQty"))});await refresh();notify("Предложение обмена отправлено");show("coop-directory");
    }else if(f.id==="coop-chat-form"){
      await request("coop",{type:"party-chat",phrase:Number(data.get("phrase"))});await refresh();show("coop-directory");
    }else if(f.id==="coop-rally-form"){
      await request("coop",{type:"rally-set",place:data.get("place")});await refresh();show("coop-directory");
    }else if(f.id==="coop-quest-form"){
      await request("coop",{type:"quest-start",dungeon:data.get("dungeon"),mode:data.get("mode")||"first"});await refresh();show("coop-directory");
    }else if(f.id==="appearance-form"){
      await action("change-appearance",{appearance:creatorAppearance()});close();other();notify("Внешность сохранена");
    }else if (f.id === "account-form") {
      const creating=dialog==="register";
      await request(dialog === "register" ? "register" : "login", {
        name: data.get("name"),
        password: data.get("password"),
        race: Number(data.get("race")),
        appearance: creating?creatorAppearance():undefined,
        prologue: creating?newPrologue:undefined,
      });
      close();
      snapshotGate.reset();connect();
      await refresh();
      selected = currentLocation(h())?.id||h().place;
      const openChat=networkAfterLogin;networkAfterLogin=false;
      setTitle(false);
      notify("Добро пожаловать, " + h().name);
      if(creating){newPrologue=initialPrologue();show("story-info:forgotten-letter");}else if(openChat)show("chat");
    } else if(f.id==="settings-form"){
      persistPreferences({fog:data.has("fog"),labels:data.has("labels"),holdBorders:data.has("holdBorders"),routes:data.has("routes"),npcMarkers:data.has("npcMarkers"),caravanMarkers:data.has("caravanMarkers"),subtitles:data.has("subtitles"),npcVoices:data.has("npcVoices"),interactionRadius:data.has("interactionRadius"),brightness:Number(data.get("brightness"))});close();notify("Настройки сохранены");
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
  if(creatorChange(e.target,$("#modal"),esc))return;
  if(e.target.name==="race")updateRace(Number(e.target.value));
  if(e.target.id==="market-category"){marketCategory=e.target.value;updateMarketResults(true);}if(e.target.id==="inventory-sort"){inventorySort=inventorySorts.some(([id])=>id===e.target.value)?e.target.value:"name";other();}if(e.target.id==="journal-status-filter"){journalState.status=e.target.value;journalState.selected=null;other();}
  if(e.target.id==="trade-quantity"){tradeView={...tradeView,quantity:Number(e.target.value)};updateMarketResults();}
  if(e.target.id==="trade-sort"){tradeView={...tradeView,sort:e.target.value,page:0,selected:null,quantity:1};updateMarketResults(true);}
});
bindConversationKeys($("#modal"),close);
$("#modal").addEventListener("close", () => {if(!$("#modal").open){dialog="";$("#modal").classList.remove("creator-modal","conversation-modal","trade-modal","ui-comfort-window");delete $("#modal").dataset.uiWindow;}});
$("#modal").addEventListener("click", (e) => {
  if (e.target === $("#modal")) close();
});
function setLayers(open){if(open){locationOpen=false;syncLocationPanel();}$("#layer-menu").hidden=!open;$("#layers").setAttribute("aria-expanded",String(open));}
$("#layers").onclick=()=>setLayers($("#layer-menu").hidden);
$("#close-layers").onclick=()=>setLayers(false);
$("#map-touch-mode").onclick=()=>{mapBrowse=!mapBrowse;const b=$("#map-touch-mode");b.textContent=mapBrowse?"Обзор":"Идти";b.setAttribute("aria-pressed",String(mapBrowse));b.title=mapBrowse?"Обзор: касание не перемещает героя":"Движение: коснись карты, чтобы идти";$(".mobile-map-help").textContent=mapBrowse?"Обзор карты · Касание не перемещает героя":"Коснись карты, чтобы идти · Два пальца — масштаб";};
$("#show-npcs").onchange=e=>persistPreferences({...preferences,npcMarkers:e.target.checked});
$("#show-wildlife").onchange=()=>{wildlifeMap.render(true);dragonMap.render(true);};
$("#show-caravans").onchange=e=>persistPreferences({...preferences,caravanMarkers:e.target.checked});
$("#show-routes").onchange = (e) => persistPreferences({...preferences,routes:e.target.checked});
$("#site-filter").onchange=()=>renderMap();
$("#hold-filter").onchange=()=>renderMap();
function updateAtlasResults(){const root=$("#directory-results");if(root){root.innerHTML=directoryBody($("#directory-search").value);enhanceAtlas(root,$("#modal").dataset.uiWindow||"atlas",true);}}
document.addEventListener("change",e=>{if(["directory-hold","directory-type"].includes(e.target.id))updateAtlasResults();});
document.addEventListener("input",e=>{if(e.target.id==="market-search"){tradeView={...tradeView,query:e.target.value,page:0,selected:null,quantity:1,pane:"list"};updateMarketResults(true);}if(e.target.id==="directory-search")updateAtlasResults();if(e.target.id==="community-search")updateCommunityFilter(e.target.value);if(e.target.id==="inventory-search"){inventoryQuery=e.target.value;inventorySelected=null;mobilePanes.inventory="list";other();const list=$(".tes-item-list");if(list)list.scrollTop=0;}if(e.target.id==="journal-search"){journalState.query=e.target.value;journalState.selected=null;mobilePanes.journal="list";other();const list=$(".journal-list");if(list)list.scrollTop=0;}if(e.target.name==="brightness"&&$("#brightness-value"))$("#brightness-value").textContent=e.target.value+"%";});
$("#show-holds").onchange=e=>persistPreferences({...preferences,holdBorders:e.target.checked});
$("#show-names").onchange = (e) => persistPreferences({...preferences,labels:e.target.checked});
$("#toggle-location").onclick=()=>{if(!$("#layer-menu").hidden)setLayers(false);if(!locationOpen&&currentLocation(h()))selected=currentLocation(h()).id;locationOpen=!locationOpen;renderMap();};
document.addEventListener("fullscreenchange",resize);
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
document.addEventListener("keydown",e=>{if(e.target.closest?.("input,textarea,select")||$("#modal").open||e.repeat||titleOpen)return;if(e.key==="Escape"){if(directoryOpen){setDirectory(null,true);}else if(menuOpen){menuOpen=false;syncMenu();$("#menu-toggle").focus({preventScroll:true});}else if(page!=="atlas")go("atlas");else if(locationOpen){locationOpen=false;syncLocationPanel();}else{menuOpen=true;syncMenu();$("#game-menu [data-do=game-menu]")?.focus({preventScroll:true});}}else if(e.key.toLowerCase()==="m"||e.key.toLowerCase()==="ь"){go("atlas");}else if(!menuOpen&&page==="atlas"&&(e.key.toLowerCase()==="e"||e.key.toLowerCase()==="у")){e.preventDefault();run(()=>dispatch("nearby-talk"));}});
window.addEventListener("resize", resize);
renderMap();
applyPreferences();
renderHeader();
syncMenu();
transform();
focusPoint(location(selected));
refresh().catch(() => {titleFailed=true;renderHeader();});
connect();
setInterval(tick, 500);
let lastWorldFrame=-Infinity;
function frame(timestamp=0){if(timestamp-lastWorldFrame>=33){lastWorldFrame=timestamp;if(!document.hidden&&!titleOpen){if(dialog==="combat"&&$("#modal").open&&h())updateCombatClock($("#modal .combat-arena"),h(),now(),waiting);interiorView.render();encounterHud.render();if(page==="atlas"){drawPlayers();dragonMap.render();if(!h()?.interior){npcMap.render();caravanMap.render();wildlifeMap.render();roadEncounterMap.render();enemyMap.render();}}}}requestAnimationFrame(frame);}
requestAnimationFrame(frame);
