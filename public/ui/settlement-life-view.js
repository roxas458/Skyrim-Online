import {buildingById} from "../interiors.js";
export function publicLifeMarkup(life,esc,btn){
 if(!life)return "";
 const metric=(label,value)=>'<div><small>'+esc(label)+'</small><b>'+value+'</b></div>';
 return '<section class="npc-life-panel"><h3>Повседневная жизнь · '+esc(life.phase)+'</h3><div class="settlement-metrics">'+metric("На улицах",life.streets)+metric("В помещениях",life.inside)+metric("Гостей в помещениях",life.publicGuests)+metric("Общих занятий",life.gatherings.length)+'</div>'+ (life.gatherings.length?life.gatherings.map(g=>'<article class="guild-card"><div class="guild-card-body"><b>'+esc(g.label)+'</b><small>'+esc(g.building?buildingById(g.building)?.name||"Общий зал":"Площадь")+' · '+g.count+' участников</small><small>'+esc(g.participants.map(n=>n.name).join(" · "))+'</small></div>'+ (g.building?btn("К зданию","building:"+g.building):"")+'</article>').join(""):'<p class="subtle">Сейчас нет общего занятия. Жители заняты своими делами.</p>')+'</section>';
}
