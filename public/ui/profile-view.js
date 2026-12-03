import {city,cities,races,goods,level,holdReputation,reputationTitle} from "../world.js";
import {site,sites} from "../locations.js";
import {portraitPath} from "../lore.js";
import {icon} from "../icons.js";
import {journalMarkup,defaultJournalState} from "./journal-view.js";
import {avatarSvg} from "../art/avatar.js";
export function renderProfile({hero,page,$,esc,btn,qname,skillsView,inventoryView,magicView,now=Date.now,journalState=defaultJournalState()}) {
  const el = $("#other");
  if(page==="journal"){const html=journalMarkup({hero,time:now(),state:journalState,esc,btn});const previous=el.querySelector(".tes-journal");const list=previous?.querySelector(".journal-list")?.scrollTop||0,right=previous?.querySelector(".journal-right")?.scrollTop||0;const focused=document.activeElement?.closest?.(".tes-journal button")?.dataset.do;el.innerHTML=html;if(el.querySelector(".journal-list"))el.querySelector(".journal-list").scrollTop=list;if(el.querySelector(".journal-right"))el.querySelector(".journal-right").scrollTop=right;if(focused)[...el.querySelectorAll("button")].find(b=>b.dataset.do===focused)?.focus({preventScroll:true});return;}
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
  if(page==="skills"||page==="magic"){const scroll=el.scrollTop,body=el.querySelector(".skill-studio-body"),bodyScroll=body?.scrollTop||0,magicScroll=[".magic-categories",".magic-list",".magic-detail"].map(s=>[s,el.querySelector(s)?.scrollTop||0]),focused=document.activeElement?.closest?.("#other button")?.dataset.do;el.innerHTML=page==="skills"?skillsView(hero):magicView(hero);el.scrollTop=scroll;for(const [s,n] of magicScroll){const panel=el.querySelector(s);if(panel)panel.scrollTop=n;}if(el.querySelector(".skill-studio-body"))el.querySelector(".skill-studio-body").scrollTop=bodyScroll;if(focused)[...el.querySelectorAll("button")].find(b=>b.dataset.do===focused)?.focus({preventScroll:true});return;}
  if(page==="inventory"){el.innerHTML=inventoryView(hero);return;}
  {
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
      btn("Гильдии и фракции", "guild-directory") + btn("Совместная игра","coop-directory") +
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
