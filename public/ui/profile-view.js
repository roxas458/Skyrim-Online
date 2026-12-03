import {city,cities,races,goods,level,holdReputation,reputationTitle} from "../world.js";
import {site,sites} from "../locations.js";
import {portraitPath} from "../lore.js";
import {icon} from "../icons.js";
import {npcJournal} from "./npc-view.js";
import {eventJournal} from "./event-view.js";
import {avatarSvg} from "../art/avatar.js";
export function renderProfile({hero,page,$,esc,btn,qname,skillsView,inventoryView,now=Date.now}) {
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
      npcJournal(hero,esc,btn,now) + eventJournal(hero,now(),esc,btn) +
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
      '</h2><div class="profile-custom-avatar">'+avatarSvg(hero.race,hero.appearance,"profile")+'</div><p>' +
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
      btn("Изменить внешность", "appearance", "outline", "profile") +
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
