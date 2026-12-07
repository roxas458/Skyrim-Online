import {activeDragons,nearbyDragons,regionalDragonNews,dragonNewsAt,dragonJournal} from "../dragons.js";
import {city} from "../world.js";
const glyph='<svg viewBox="0 0 40 30" aria-hidden="true"><path d="M20 13L4 2 9 13 1 11 8 24 16 19 20 29 24 19 32 24 39 11 31 13 36 2 20 13Z" fill="currentColor"/><path d="M20 2L17 11 20 18 23 11Z" fill="currentColor"/></svg>';
export function createDragonMap({layer,now,enabled}){
 let previous=-Infinity,was=null;const nodes=new Map();
 function render(force=false){
  const t=now(),visible=enabled();if(!force&&visible===was&&Math.abs(t-previous)<500)return;
  previous=t;was=visible;layer.hidden=!visible;
  const entries=visible?activeDragons(t):[],wanted=new Set(entries.map(e=>e.id));
  for(const [id,n] of nodes)if(!wanted.has(id)){n.remove();nodes.delete(id);}
  for(const d of entries){
   let n=nodes.get(d.id);if(!n){n=document.createElement("button");n.type="button";n.className="dragon-pin";n.dataset.do="dragons";n.innerHTML=glyph;layer.append(n);nodes.set(d.id,n);}
   n.style.left=d.position.x+"%";n.style.top=d.position.y+"%";n.style.setProperty("--dragon-heading",d.heading+"deg");n.title="Дракон · "+city(d.hold).name;n.setAttribute("aria-label",n.title);
  }
 }
 return {render};
}
export function dragonNewsMarkup(place,now,esc,btn){
 const news=place?regionalDragonNews(place,now):dragonNewsAt(now);
 if(!news.length)return "";
 return '<section class="dragon-news"><h3>Вести о драконах</h3>'+news.map(e=>'<article><small>'+esc(city(e.hold).name)+(e.active?" · Сейчас":" · Недавно")+'</small><b>'+esc(e.title)+'</b><p>'+esc(e.text)+'</p>'+btn("На карте","locate:"+e.hold)+'</article>').join("")+btn("Наблюдения","dragons")+'</section>';
}
export function dragonDirectory(hero,now,esc,btn){
 const active=activeDragons(now),near=nearbyDragons(hero,now),known=dragonJournal(hero);
 return '<section class="wildlife-panel dragon-news"><header><small>ВОЗВРАЩЕНИЕ ДРАКОНОВ</small><h3>Наблюдения в Скайриме</h3><p>Драконы существуют отдельно от наземных существ. Их появление не прерывает путешествия и не изменяет сюжет.</p></header><h3>В небе сейчас · '+active.length+'</h3>'+(active.length?active.map(d=>'<article><b>'+esc(city(d.hold).name)+'</b><small>В полёте</small>'+btn("К владению","locate:"+d.hold)+(near.some(e=>e.id===d.id)?btn("Записать наблюдение","dragon-observe:"+d.id,"btn"):"<small>Вне поля зрения героя</small>")+'</article>').join(""):"<p>Сейчас нет видимых драконов.</p>")+'<h3>Личный журнал</h3>'+(known.length?known.map(r=>'<div class="row"><span>'+esc(city(r.hold).name)+'</span><b>'+r.count+' наблюд.</b></div>').join(""):"<p>Наблюдений пока нет.</p>")+btn("Обновить","dragons")+btn("Бестиарий","wildlife")+'</section>';
}
