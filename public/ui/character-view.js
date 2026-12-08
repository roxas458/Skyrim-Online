import {constellationView} from "./constellation-view.js";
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
export function skillsView(hero,options){return constellationView(hero,options);}
export function raceGallery(selected,esc){
 return '<div class="race-gallery" aria-label="Народы Тамриэля">'+races.map((race,id)=>'<button type="button" class="race-card '+(id===selected?'chosen':'')+'" data-race="'+id+'" aria-pressed="'+(id===selected)+'"><img src="'+portraitPath(id)+'" alt=""><b>'+esc(race[0])+'</b><small>'+esc(raceOrigins[id])+'</small></button>').join("")+'</div>';
}
