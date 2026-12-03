import {races,level} from "../world.js";
import {guardianNames} from "../locations.js";
import {raceOrigins,portraitPath} from "../lore.js";
import {vitalsAt,skillGroups,skillName,raceProfiles,skillValue,allSkills} from "../character.js";
import {levelPoints} from "../settlements.js";
function levelView(hero,{now,attrNames,btn}){
 const v=vitalsAt(hero,now()),points=levelPoints(hero);
 return '<div class="level-panel"><div class="kicker">Развитие героя</div><h3>Уровень '+level(hero.xp)+'</h3><div class="skill-track"><i style="width:'+(hero.xp%50)*2+'%"></i></div><p>Доступно очков: '+points+'</p><div class="attribute-grid">'+Object.entries(attrNames).map(([id,name])=>'<div><small>'+name+'</small><strong>'+v["max"+id[0].toUpperCase()+id.slice(1)]+'</strong>'+(points?btn("+10","attribute-"+id):"")+'</div>').join("")+'</div></div>';
}
export function raceDetails(id,esc){
 const r=raceProfiles[id];
 return '<article class="race-dossier"><div class="race-intro"><img src="'+portraitPath(id)+'" alt=""><div><div class="kicker">'+esc(raceOrigins[id])+'</div><h3>'+esc(races[id][0])+'</h3><p>'+esc(r.description)+'</p></div></div><div class="race-traits"><div><small>Особенность в Skyrim</small><p>'+esc(r.passive)+'</p></div><div><small>Расовая сила</small><b>'+esc(r.power)+'</b><p>'+esc(r.powerDesc)+'</p></div></div><h4>Стартовые навыки</h4><div class="race-bonus-grid">'+Object.entries(r.bonuses).map(([id,n])=>'<span>'+esc(skillName(id))+' <b>+'+n+'</b></span>').join("")+'</div><p class="subtle">Способности, зависящие от боевой системы и окружения, пока описаны для справки. Действующий бонус проекта: '+esc(races[id][2])+'</p></article>';
}
const skillDescriptions={oneHanded:"Владение одноручным оружием.",twoHanded:"Владение двуручным оружием.",archery:"Владение луками.",block:"Защита и блокирование.",smithing:"Создание и улучшение снаряжения.",heavyArmor:"Владение тяжёлой бронёй.",alchemy:"Работа с ингредиентами и зельями.",lightArmor:"Владение лёгкой бронёй.",lockpicking:"Открытие запертых замков.",pickpocket:"Навык карманных краж в игровом мире.",sneak:"Незаметное перемещение.",speech:"Торговля и общение с жителями.",alteration:"Магический свет и восстановление выносливости.",conjuration:"Призыв магических существ.",destruction:"Боевые заклинания.",illusion:"Заклинания иллюзии.",restoration:"Магическое восстановление здоровья.",enchanting:"Зачарование снаряжения."};
const implemented=new Set(["smithing","speech","alteration","restoration"]);
export function skillsView(hero,{esc,now,attrNames,btn,selected="restoration"}){
 const id=allSkills.some(([key])=>key===selected)?selected:"restoration",value=skillValue(hero,id);
 const rank=value>=100?"Мастер":value>=75?"Эксперт":value>=50?"Адепт":value>=25?"Ученик":"Новичок";
 const stars=Array.from({length:60},(_,i)=>'<circle cx="'+((i*137+23)%1000)+'" cy="'+((i*71+17)%540)+'" r="'+(i%7===0?1.8:.7)+'" opacity="'+(.25+i%5*.13)+'"/>').join("");
 return '<div class="skill-studio"><svg class="skill-sky" viewBox="0 0 1000 540" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><g fill="#e2ecff">'+stars+'</g></svg><header><button type="button" data-do="cross-toggle">‹ Меню</button><span>НАВЫКИ</span><button type="button" data-nav="atlas">К миру</button></header><div class="skill-studio-body"><div class="skill-constellations">'+skillGroups.map(group=>'<section class="skill-constellation '+group.id+'"><div class="constellation-emblem" aria-hidden="true">✧</div><h3>'+esc(group.name)+'</h3>'+group.skills.map(([key,name])=>{const val=skillValue(hero,key);return '<button type="button" data-do="skill-select:'+key+'" aria-pressed="'+(key===id)+'" class="skill-entry '+(key===id?"chosen":"")+'"><span>'+esc(name)+'</span><b>'+val+'</b><div class="skill-track"><i style="width:'+val+'%"></i></div></button>';}).join("")+'</section>').join("")+'</div><article class="skill-detail"><div class="kicker">'+esc(rank)+'</div><h2>'+esc(skillName(id))+' · '+value+'</h2><p>'+esc(skillDescriptions[id])+'</p><div class="skill-track"><i style="width:'+value+'%"></i></div><p class="subtle">'+(implemented.has(id)?"Развивается действующими игровыми действиями и обучением.":"Значение навыка сохраняется. Полная механика и перки появятся в следующих обновлениях.")+'</p><p>Благословение: '+esc(guardianNames[hero.guardian]||"Не выбрано")+'</p></article>'+levelView(hero,{now,attrNames,btn})+'</div></div>';
}
export function raceGallery(selected,esc){
 return '<div class="race-gallery" aria-label="Народы Тамриэля">'+races.map((race,id)=>'<button type="button" class="race-card '+(id===selected?'chosen':'')+'" data-race="'+id+'" aria-pressed="'+(id===selected)+'"><img src="'+portraitPath(id)+'" alt=""><b>'+esc(race[0])+'</b><small>'+esc(raceOrigins[id])+'</small></button>').join("")+'</div>';
}
