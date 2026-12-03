import {races} from "../world.js";
import {raceProfiles,skillName} from "../character.js";
import {raceOrigins} from "../lore.js";
import {options,colors,skinPalette,normalizeAppearance,randomAppearance} from "../appearance.js";
import {avatarSvg} from "../art/avatar.js";
const tabs=[["race","Раса"],["body","Тело"],["head","Голова"],["hair","Волосы"],["eyes","Глаза"],["beard","Борода"],["name","Имя"]];
const groups={body:[["sex","Пол"],["build","Телосложение"],["skin","Оттенок кожи / шерсти"],["outfit","Стиль одежды (эскиз)"]],head:[["face","Форма лица"],["age","Возраст"],["brows","Брови"],["marks","Роспись"],["scars","Шрамы"]],hair:[["hair","Причёска / гребень"],["hairColor","Цвет волос / гребня"]],eyes:[["eyes","Цвет глаз"]],beard:[["beard","Борода"]]};
let state=null;
export const creatorAppearance=()=>state?normalizeAppearance(state.appearance,state.race):undefined;
export function creatorMarkup(){
 state={race:0,tab:"race",appearance:normalizeAppearance({},0)};
 return '<div class="creator-scene"><div class="creator-shade"></div><header class="creator-header"><div class="creator-brand">SKYRIM <small>ONLINE</small></div><div class="creator-tabs" role="tablist" aria-label="Настройка персонажа"></div><button type="button" class="creator-exit" data-do="close" aria-label="Закрыть">×</button></header><form id="account-form" class="creator-form"><input type="hidden" name="race" value="0"><div class="creator-stage"><aside class="creator-controls" aria-label="Параметры внешности"><div id="creator-options"></div><div class="creator-actions"><button type="button" data-creator="random">Случайный облик</button><button type="button" data-creator="reset">Сбросить</button></div></aside><div class="creator-preview"><div id="creator-avatar"></div><div class="creator-caption"><span id="creator-race-label"></span><small>Предпросмотр · рисованный аватар</small></div></div><aside id="creator-details" class="creator-details"></aside></div><section id="creator-identity" class="creator-identity" hidden><label>Имя героя<input name="name" autocomplete="username" required minlength="2" maxlength="24" placeholder="Например, Рунар"></label><label>Пароль<input name="password" type="password" autocomplete="new-password" minlength="10" maxlength="128" required placeholder="От 10 символов"></label><p>Имя и пароль используются для входа. Создание нового героя не удаляет прежнего.</p></section><footer class="creator-footer"><button type="button" data-do="login">Загрузить героя</button><span id="creator-summary"></span><button type="button" data-creator="next">Далее ›</button><button id="creator-finish" type="submit" class="creator-finish" hidden>Готово · начать путешествие</button></footer></form></div>';
}
export function renderCreator(root,esc){
 if(!state||!root.querySelector(".creator-scene"))return;
 const find=s=>root.querySelector(s),a=state.appearance=normalizeAppearance(state.appearance,state.race),r=raceProfiles[state.race],name=races[state.race][0];
 find(".creator-tabs").innerHTML=tabs.map(([id,label])=>'<button type="button" role="tab" aria-selected="'+(state.tab===id)+'" class="'+(state.tab===id?"active":"")+'" data-creator-tab="'+id+'">'+esc(label)+'</button>').join("");
 find('[name="race"]').value=state.race;
 find("#creator-avatar").innerHTML=avatarSvg(state.race,a,"creation");
 find("#creator-race-label").textContent=name+" · "+options.sex[a.sex];
 find("#creator-summary").textContent=name+" · "+options.hair[a.hair]+" · "+options.sex[a.sex];
 find("#creator-details").innerHTML='<div class="creator-kicker">'+esc(raceOrigins[state.race])+'</div><h2>'+esc(name)+'</h2><p>'+esc(r.description)+'</p><div class="creator-rule"></div><h3>'+esc(races[state.race][1])+'</h3><p>'+esc(races[state.race][2])+'</p><h3>Стартовые навыки</h3><div class="creator-bonuses">'+Object.entries(r.bonuses).map(([id,n])=>'<span>'+esc(skillName(id))+' <b>+'+n+'</b></span>').join("")+'</div>';
 find("#creator-options").innerHTML=state.tab==="race"?'<div class="creator-kicker">Народы Тамриэля</div><div class="creator-races">'+races.map((r,i)=>'<button type="button" data-creator-race="'+i+'" aria-pressed="'+(i===state.race)+'" class="'+(i===state.race?"selected":"")+'">'+esc(r[0])+'<span>◇</span></button>').join("")+'</div>':state.tab==="name"?'<div class="creator-kicker">Последний шаг</div><h2>Начало истории</h2><p>Выбери имя героя и создай учётную запись.</p>':(groups[state.tab]||[]).map(([key,label])=>'<div class="creator-option"><label for="appearance-'+key+'">'+esc(label)+'</label><div class="creator-select"><button type="button" aria-label="Предыдущий вариант: '+esc(label)+'" data-creator-cycle="'+key+':-1">‹</button><select id="appearance-'+key+'" data-creator-option="'+key+'" '+(state.race===9&&key==="beard"?"disabled":"")+'>'+options[key].map((v,i)=>'<option value="'+i+'" '+(i===a[key]?"selected":"")+'>'+esc(v)+'</option>').join("")+'</select><button type="button" aria-label="Следующий вариант: '+esc(label)+'" data-creator-cycle="'+key+':1">›</button></div>'+(colors[key]?'<div class="creator-swatches">'+(key==="skin"?skinPalette(state.race):colors[key]).map((c,i)=>'<button type="button" style="--swatch:'+c+'" aria-label="'+esc(options[key][i])+'" aria-pressed="'+(i===a[key])+'" data-creator-swatch="'+key+':'+i+'"></button>').join("")+'</div>':"")+'</div>').join("");
 find("#creator-identity").hidden=state.tab!=="name";
 find("#creator-finish").hidden=state.tab!=="name";
 find('[data-creator="next"]').hidden=state.tab==="name";
 // Form validity is only requested on the final tab.
 find('[name="name"]').disabled=state.tab!=="name";find('[name="password"]').disabled=state.tab!=="name";
}
export function creatorClick(button,root,esc){
 if(!state||!button.closest(".creator-scene"))return false;
 const d=button.dataset;
 if(d.creatorTab&&tabs.some(([id])=>id===d.creatorTab))state.tab=d.creatorTab;
 else if(d.creatorRace!==undefined){state.race=Math.max(0,Math.min(9,Number(d.creatorRace)||0));state.appearance=normalizeAppearance(state.appearance,state.race);}
 else if(d.creatorCycle){const [key,step]=d.creatorCycle.split(":");if(Object.hasOwn(options,key))state.appearance[key]=(state.appearance[key]+Number(step)+options[key].length)%options[key].length;}
 else if(d.creatorSwatch){const [key,n]=d.creatorSwatch.split(":");if(Object.hasOwn(options,key))state.appearance[key]=Number(n);}
 else if(d.creator==="random")state.appearance=randomAppearance(state.race);
 else if(d.creator==="reset")state.appearance=normalizeAppearance({},state.race);
 else if(d.creator==="next")state.tab=tabs[Math.min(tabs.length-1,tabs.findIndex(([id])=>id===state.tab)+1)][0];
 else return false;
 renderCreator(root,esc);const target=[...root.querySelectorAll("button")].find(b=>Object.keys(d).some(k=>k.startsWith("creator")&&b.dataset[k]===d[k]));target?.focus({preventScroll:true});return true;
}
export function creatorChange(target,root,esc){
 const key=target.dataset.creatorOption;
 if(!state||!key||!Object.hasOwn(options,key))return false;
 state.appearance[key]=Number(target.value);renderCreator(root,esc);root.querySelector("#appearance-"+key)?.focus({preventScroll:true});return true;
}
