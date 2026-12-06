import {races} from "../world.js";
import {raceProfiles,skillName} from "../character.js";
import {raceOrigins} from "../lore.js";
import {options,colors,skinPalette,normalizeAppearance,randomAppearance} from "../appearance.js";
import {avatarSvg} from "../art/avatar.js";
import {appearancePresets} from "../appearance-presets.js";
import {tamrielName,nameTraditions} from "../data/tamriel-names.js";
const tabs=[["race","Раса"],["presets","Облики"],["body","Тело"],["head","Голова"],["hair","Волосы"],["eyes","Глаза"],["beard","Борода"],["name","Имя"]];
const groups={body:[["sex","Пол"],["build","Телосложение"],["skin","Оттенок кожи / шерсти"],["outfit","Стиль одежды (эскиз)"]],head:[["face","Форма лица"],["age","Возраст"],["brows","Брови"],["marks","Роспись"],["scars","Шрамы"]],hair:[["hair","Причёска / гребень"],["hairColor","Цвет волос / гребня"]],eyes:[["eyes","Цвет глаз"]],beard:[["beard","Борода"]]};
export const previewLights=Object.freeze([{id:"day",name:"Дневной свет"},{id:"dusk",name:"Закат"},{id:"night",name:"Лунный свет"}]);
let state=null;
export const creatorAppearance=()=>state?normalizeAppearance(state.appearance,state.race):undefined;
export function creatorMarkup(hero=null){
 const editing=!!hero,race=editing?hero.race:0,original=normalizeAppearance(hero?.appearance,race);
 state={race,tab:editing?"presets":"race",appearance:{...original},original,editing,zoom:false,undo:[],light:0,motion:true};
 return '<div class="creator-scene" data-light="day" data-motion="true"><div class="creator-shade"></div><div class="creator-atmosphere" aria-hidden="true"></div><header class="creator-header"><div class="creator-brand">SKYRIM <small>ONLINE</small></div><div class="creator-tabs" role="tablist" aria-label="Настройка персонажа"></div><button type="button" class="creator-exit" data-do="close" aria-label="Закрыть">×</button></header><form id="'+(editing?"appearance-form":"account-form")+'" class="creator-form"><input type="hidden" name="race" value="0"><div class="creator-stage"><aside class="creator-controls" aria-label="Параметры внешности"><div id="creator-options"></div><div class="creator-actions"><button type="button" data-creator="random">Случайный облик</button><button type="button" data-creator="reset">Сбросить</button></div></aside><div class="creator-preview"><div id="creator-avatar"></div><div class="creator-preview-tools"><button type="button" data-creator="zoom" aria-pressed="false">Приблизить лицо</button><button type="button" data-creator="undo" disabled>Отменить изменение</button><button type="button" data-creator="light" aria-label="Сменить освещение">Дневной свет</button><button type="button" data-creator="motion" aria-pressed="true">Анимация: вкл.</button></div><div class="creator-caption"><span id="creator-race-label"></span><small>Предпросмотр · рисованный аватар</small></div></div><aside id="creator-details" class="creator-details"></aside></div><section id="creator-identity" class="creator-identity" hidden><label>Имя героя<input name="name" autocomplete="username" required minlength="2" maxlength="24" placeholder="Имя из Тамриэля"></label><label>Имена народа<button type="button" data-creator="suggest-name">Предложить имя по расе</button><small id="creator-name-tradition"></small></label><label>Пароль<input name="password" type="password" autocomplete="new-password" minlength="10" maxlength="128" required placeholder="От 10 символов"></label><p>Имя и пароль используются для входа. Создание нового героя не удаляет прежнего.</p></section><footer class="creator-footer"><button type="button" data-do="'+(editing?"close":"login")+'">'+(editing?"Отмена":"Загрузить героя")+'</button><span id="creator-summary"></span><button type="button" data-creator="next">Далее ›</button><button id="creator-finish" type="submit" class="creator-finish" hidden>'+(editing?"Сохранить облик":"Готово · начать путешествие")+'</button></footer></form></div>';
}
export function renderCreator(root,esc){
 if(!state||!root.querySelector(".creator-scene"))return;
 const scroll=root.querySelector(".creator-controls")?.scrollTop||0;
 const find=s=>root.querySelector(s),a=state.appearance=normalizeAppearance(state.appearance,state.race),r=raceProfiles[state.race],name=races[state.race][0];
 find(".creator-tabs").innerHTML=tabs.map(([id,label])=>'<button type="button" role="tab" aria-selected="'+(state.tab===id)+'" class="'+(state.tab===id?"active":"")+'" data-creator-tab="'+id+'">'+esc(state.editing&&id==="name"?"Готово":label)+'</button>').join("");
 find('[name="race"]').value=state.race;
 const nameInput=find('[name="name"]');if(nameInput){nameInput.placeholder=tamrielName(state.race,a.sex,42,3).slice(0,24);find("#creator-name-tradition").textContent=nameTraditions[state.race];}
 find("#creator-avatar").innerHTML=avatarSvg(state.race,a,"creation");
 find("#creator-avatar").classList.toggle("closeup",state.zoom);
 const scene=find(".creator-scene");scene.dataset.light=previewLights[state.light].id;scene.dataset.motion=String(state.motion);
 find('[data-creator="light"]').textContent=previewLights[state.light].name;
 const motion=find('[data-creator="motion"]');motion.textContent=state.motion?"Анимация: вкл.":"Анимация: выкл.";motion.setAttribute("aria-pressed",String(state.motion));
 const zoom=find('[data-creator="zoom"]');zoom.textContent=state.zoom?"Обычный вид":"Приблизить лицо";zoom.setAttribute("aria-pressed",String(state.zoom));find('[data-creator="undo"]').disabled=!state.undo.length;
 find("#creator-race-label").textContent=name+" · "+options.sex[a.sex];
 find("#creator-summary").textContent=name+" · "+options.hair[a.hair]+" · "+options.sex[a.sex];
 find("#creator-details").innerHTML='<div class="creator-kicker">'+esc(raceOrigins[state.race])+'</div><h2>'+esc(name)+'</h2><p>'+esc(r.description)+'</p><div class="creator-rule"></div><h3>'+esc(races[state.race][1])+'</h3><p>'+esc(races[state.race][2])+'</p><h3>Стартовые навыки</h3><div class="creator-bonuses">'+Object.entries(r.bonuses).map(([id,n])=>'<span>'+esc(skillName(id))+' <b>+'+n+'</b></span>').join("")+'</div>';
 find("#creator-options").innerHTML=state.tab==="race"?'<div class="creator-kicker">Народы Тамриэля</div><div class="creator-races">'+races.map((r,i)=>'<button type="button" data-creator-race="'+i+'" '+(state.editing&&i!==state.race?"disabled":"")+' aria-pressed="'+(i===state.race)+'" class="'+(i===state.race?"selected":"")+'">'+esc(r[0])+'<span>◇</span></button>').join("")+'</div>':state.tab==="presets"?presetGrid(state.race,a,esc):state.tab==="name"?'<div class="creator-kicker">Последний шаг</div><h2>'+ (state.editing?"Новый облик":"Начало истории")+'</h2><p>'+(state.editing?"Изменения затронут только внешний вид. Раса, имя, навыки и имущество сохранятся.":"Выбери имя героя и создай учётную запись.")+'</p>':(groups[state.tab]||[]).map(([key,label])=>'<div class="creator-option"><label for="appearance-'+key+'">'+esc(label)+'</label><div class="creator-select"><button type="button" aria-label="Предыдущий вариант: '+esc(label)+'" data-creator-cycle="'+key+':-1">‹</button><select id="appearance-'+key+'" data-creator-option="'+key+'" '+(state.race===9&&key==="beard"?"disabled":"")+'>'+options[key].map((v,i)=>'<option value="'+i+'" '+(i===a[key]?"selected":"")+'>'+esc(v)+'</option>').join("")+'</select><button type="button" aria-label="Следующий вариант: '+esc(label)+'" data-creator-cycle="'+key+':1">›</button></div>'+(colors[key]?'<div class="creator-swatches">'+(key==="skin"?skinPalette(state.race):colors[key]).map((c,i)=>'<button type="button" style="--swatch:'+c+'" aria-label="'+esc(options[key][i])+'" aria-pressed="'+(i===a[key])+'" data-creator-swatch="'+key+':'+i+'"></button>').join("")+'</div>':"")+(key==="hair"?hairGrid(state.race,a,esc):"")+'</div>').join("");
 find("#creator-identity").hidden=state.editing||state.tab!=="name";
 find("#creator-finish").hidden=state.tab!=="name";
 find('[data-creator="next"]').hidden=state.tab==="name";
 find(".creator-controls").scrollTop=scroll;
 // Form validity is only requested on the final tab.
 find('[name="name"]').disabled=state.editing||state.tab!=="name";find('[name="password"]').disabled=state.editing||state.tab!=="name";
}
export function presetGrid(race,a,esc){
 return '<div class="creator-kicker">Готовые облики</div><div class="creator-gallery">'+appearancePresets(race,a.sex).map(p=>'<button type="button" data-creator-preset="'+p.id+'" aria-label="'+esc(p.name)+'"><div class="creator-thumb">'+avatarSvg(race,p.appearance,"preset"+p.id)+'</div><span>'+esc(p.name)+'</span></button>').join("")+'</div>';
}
export function hairGrid(race,a,esc){
 return '<div class="creator-gallery hair-gallery">'+options.hair.map((name,i)=>'<button type="button" data-creator-swatch="hair:'+i+'" aria-pressed="'+(a.hair===i)+'"><div class="creator-thumb">'+avatarSvg(race,{...a,hair:i},"hair"+i)+'</div><span>'+esc(name)+'</span></button>').join("")+'</div>';
}
function checkpoint(){state.undo.push({race:state.race,appearance:{...state.appearance}});if(state.undo.length>30)state.undo.shift();}
export function creatorClick(button,root,esc){
 if(!state||!button.closest(".creator-scene"))return false;
 const d=button.dataset;
 if(d.creator==="suggest-name"){const input=root.querySelector('[name="name"]');if(input&&!state.editing){let name="";for(let i=0;i<12;i++){name=tamrielName(state.race,state.appearance.sex,Math.floor(Math.random()*4294967296));if(name.length<=24)break;}input.value=name.length<=24?name:name.split(" ")[0];input.focus();}return true;}
 if(d.creatorTab&&tabs.some(([id])=>id===d.creatorTab))state.tab=d.creatorTab;
 else if(d.creatorRace!==undefined){if(state.editing)return true;checkpoint();state.race=Math.max(0,Math.min(9,Number(d.creatorRace)||0));state.appearance=normalizeAppearance(state.appearance,state.race);}
 else if(d.creatorCycle){const [key,step]=d.creatorCycle.split(":");if(Object.hasOwn(options,key)){checkpoint();state.appearance[key]=(state.appearance[key]+Number(step)+options[key].length)%options[key].length;}}
 else if(d.creatorSwatch){const [key,n]=d.creatorSwatch.split(":");if(Object.hasOwn(options,key)){checkpoint();state.appearance[key]=Number(n);}}
 else if(d.creatorPreset!==undefined){const preset=appearancePresets(state.race,state.appearance.sex)[Number(d.creatorPreset)];if(preset){checkpoint();state.appearance={...preset.appearance};}}
 else if(d.creator==="random"){checkpoint();state.appearance=randomAppearance(state.race);}
 else if(d.creator==="reset"){checkpoint();state.appearance=state.editing?{...state.original}:normalizeAppearance({},state.race);}
 else if(d.creator==="zoom")state.zoom=!state.zoom;
 else if(d.creator==="light")state.light=(state.light+1)%previewLights.length;
 else if(d.creator==="motion")state.motion=!state.motion;
 else if(d.creator==="undo"){const prev=state.undo.pop();if(prev){state.race=prev.race;state.appearance=prev.appearance;}}
 else if(d.creator==="next")state.tab=tabs[Math.min(tabs.length-1,tabs.findIndex(([id])=>id===state.tab)+1)][0];
 else return false;
 renderCreator(root,esc);const target=[...root.querySelectorAll("button")].find(b=>Object.keys(d).some(k=>k.startsWith("creator")&&b.dataset[k]===d[k]));target?.focus({preventScroll:true});return true;
}
export function creatorChange(target,root,esc){
 const key=target.dataset.creatorOption;
 if(!state||!key||!Object.hasOwn(options,key))return false;
 checkpoint();state.appearance[key]=Number(target.value);renderCreator(root,esc);root.querySelector("#appearance-"+key)?.focus({preventScroll:true});return true;
}
