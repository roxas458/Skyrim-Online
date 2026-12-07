import {level} from "../world.js";
import {journalDate} from "../quest-journal.js";
export const directions=Object.freeze([{id:"skills",label:"Навыки",direction:"north",key:"ArrowUp"},{id:"magic",label:"Магия",direction:"west",key:"ArrowLeft"},{id:"inventory",label:"Предметы",direction:"east",key:"ArrowRight"},{id:"atlas",label:"Карта",direction:"south",key:"ArrowDown"}]);
export const crossDirection=key=>directions.find(x=>x.key===key)?.id;
export function crossMenuMarkup(){
 return '<div class="cross-stage"><svg class="cross-ornament" viewBox="0 0 640 280" aria-hidden="true"><g fill="none" stroke="currentColor" stroke-width="1.5"><path d="M320 12 330 110 351 130 598 140 351 150 330 170 320 268 310 170 289 150 42 140 289 130 310 110Z"/><path d="M320 37 324 115 344 136 548 140 344 144 324 165 320 243 316 165 296 144 92 140 296 136 316 115Z"/><circle cx="320" cy="140" r="27"/><circle cx="320" cy="140" r="19"/><path d="M320 105 344 140 320 175 296 140ZM285 140 320 116 355 140 320 164ZM300 120Q320 97 340 120T340 160Q320 183 300 160T300 120Z"/></g></svg>'+directions.map(x=>'<button type="button" class="cross-choice '+x.direction+'" data-cross-choice="'+x.id+'" data-nav="'+x.id+'">'+x.label+'</button>').join("")+'<button type="button" class="cross-center" data-do="cross-close" aria-label="Закрыть меню">◇</button></div><div class="cross-bottom"><div class="cross-progress"><small>УРОВЕНЬ</small><strong id="cross-level"></strong><div class="cross-xp" role="progressbar" aria-label="Опыт до следующего уровня" aria-valuemin="0" aria-valuemax="50" aria-valuenow="0"><i></i></div></div><div class="cross-shortcuts"><button data-nav="profile" type="button">Персонаж</button><button data-nav="journal" type="button">Журнал</button><button data-do="cross-system" type="button">Система</button><button data-do="cross-close" type="button">Назад <kbd>Tab</kbd></button></div><span id="cross-date"></span></div>';
}
export function updateCrossMenu(root,hero,now,selected){
 if(!hero)return;
 root.querySelector("#cross-level").textContent=level(hero.xp);
 const xp=hero.xp%50,track=root.querySelector(".cross-xp");track.setAttribute("aria-valuenow",String(xp));track.firstElementChild.style.width=(xp*2)+"%";
 root.querySelector("#cross-date").textContent=journalDate(now);
 for(const b of root.querySelectorAll("[data-cross-choice]")){const active=b.dataset.crossChoice===selected;b.classList.toggle("chosen",active);b.setAttribute("aria-pressed",String(active));}
}
