import {species,habitats,wildlifeEntries,regionalPopulation,speciesById,habitatById,wildlifeById,wildlifeMotion,localWildlifeRegion,wildlifeCategory,wildlifeSymbol,wildlifeReaction,HABITAT_MARGIN} from "../wildlife.js";
import {creatureAwareness} from "../creature-awareness.js";
import {cities} from "../world.js";
import {regions} from "../regional-weather.js";
import {behaviourLabels} from "../wildlife-behaviour.js";
import {layerViewport,setMarkerPosition,setAttr} from "./map-viewport.js";
export function createWildlifeMap({layer,terrain,now,enabled,hero=()=>null}){
 let previous=-Infinity,lastZoom=0,lastEnabled=null;const nodes=new Map();
 function render(force=false){
  const time=now(),zoom=Number(terrain.dataset.zoom)||1,active=enabled();
  if(!force&&active===lastEnabled&&zoom===lastZoom&&Math.abs(time-previous)<500)return;
  previous=time;lastZoom=zoom;lastEnabled=active;layer.hidden=!active;if(!active)return;
  const inViewport=layerViewport(layer);let entries;
  if(zoom<2.8){
   entries=cities.map(c=>{const hs=habitats.filter(h=>h.region===c.id),p={x:Math.min(97,c.x+2.6),y:Math.min(97,c.y+2.2)},count=hs.reduce((n,h)=>n+h.members.length,0);return {id:"region-wildlife-"+c.id,name:regions[c.id].name+" · "+count+" животных и существ",position:p,cluster:true,region:true,count};}).filter(e=>inViewport(e.position));
  }else if(zoom<7){
   const grid=new Map(),cell=5/zoom;
   for(const h of habitats.filter(h=>inViewport(h,HABITAT_MARGIN))){const k=Math.floor(h.x/cell)+":"+Math.floor(h.y/cell);const old=grid.get(k);if(old){old.count+=h.members.length;old.name=old.count+" существ в ближайших угодьях";}else grid.set(k,{id:h.id,name:h.name,position:h,cluster:true,count:h.members.length});}
   entries=[...grid.values()];
  }else entries=wildlifeEntries(time,h=>inViewport(h,HABITAT_MARGIN)).filter(e=>inViewport(e.position));
  const wanted=new Set(entries.map(e=>e.id));
  for(const [id,n] of nodes)if(!wanted.has(id)){n.remove();nodes.delete(id);}
  for(const e of entries){
   let n=nodes.get(e.id);
   if(!n){n=document.createElement("button");n.type="button";n.dataset.do=e.region?"wildlife":e.cluster?"wildlife-habitat:"+e.id:"wildlife-detail:"+e.id;n.className="wildlife-pin"+(e.cluster?" cluster":"");n.textContent=e.cluster?String(e.count):wildlifeSymbol(e.species);layer.append(n);nodes.set(e.id,n);}
   if(e.cluster)n.textContent=String(e.count);
   setMarkerPosition(n,e.position);const reaction=e.cluster?null:wildlifeReaction(e,hero(),time);n.title=e.name+(e.behavior?" · "+e.behavior:"")+(e.awareness?" · "+e.awareness.label:"")+(reaction?" · "+reaction.label:"");n.classList.toggle("aware",!!e.awareness||["wary","alert"].includes(reaction?.id));setAttr(n,"aria-label",n.title);n.classList.toggle("creature",e.kind==="creature");n.classList.toggle("resting",e.active===false);n.classList.toggle("herd",e.cluster?habitatById(e.id)?.kind==="herd":e.category==="herd");n.classList.toggle("domestic",e.category==="domestic");n.classList.toggle("aquatic",e.category==="aquatic");n.classList.toggle("air",e.category==="air");
  }
 }
 return {render};
}
export function wildlifeDirectory(hero,now,nearby,esc,btn){
 const local=localWildlifeRegion(hero,now),journal=hero?.wildlifeJournal||{},pop=regionalPopulation(now);
 const near=nearby.length?nearby.map(w=>'<article><b>'+esc(w.name)+'</b><small>'+esc(w.behavior)+(w.reaction?" · "+esc(w.reaction.label):"")+'</small>'+(w.social?'<small>'+esc(w.social)+'</small>':"")+btn("Наблюдать","wildlife-observe:"+w.id)+'</article>').join(""):'<p class="subtle">Поблизости пока никого нет.</p>';
 return '<div class="wildlife-panel"><div class="wildlife-summary"><b>'+species.length+' видов</b><b>'+habitats.length+' угодий</b><b>'+pop.reduce((n,r)=>n+r.total,0)+' существ</b></div><h3>Поблизости</h3>'+near+btn("Возвращение драконов","dragons")+'<h3>Региональные популяции</h3>'+pop.map(r=>'<details '+(r.region===local?"open":"")+'><summary>'+esc(r.name)+' · '+r.total+' · активны '+r.active+'</summary><p class="subtle">Сезонные угодья: '+r.migratory+' · в укрытии: '+r.sheltered+'</p><div class="wildlife-list">'+Object.entries(r.activities).map(([id,n])=>'<span>'+esc(behaviourLabels[id])+' <b>'+n+'</b></span>').join("")+'</div><div class="wildlife-list">'+Object.entries(r.species).map(([id,n])=>'<span>'+esc(speciesById(id).name)+' <b>'+n+'</b></span>').join("")+'</div>'+habitats.filter(h=>h.region===r.region).map(h=>btn(h.name,"wildlife-habitat:"+h.id)).join("")+'</details>').join("")+'<details><summary>Все виды · '+species.length+'</summary><div class="wildlife-species-grid">'+species.map(s=>'<article><b>'+esc(wildlifeSymbol(s.id))+' '+esc(s.name)+'</b><small>'+esc(s.habitat)+' · '+esc(s.temperament)+'</small></article>').join("")+'</div></details><h3>Полевой журнал · '+Object.keys(journal).length+'/'+species.length+'</h3>'+species.filter(s=>journal[s.id]).map(s=>'<p>'+esc(s.name)+' · '+journal[s.id].count+' · '+esc(regions[journal[s.id].region]?.name||"")+(journal[s.id].activity?" · "+esc(behaviourLabels[journal[s.id].activity]||""):"")+'</p>').join("")+'<p class="subtle">Наблюдения добровольны и не прерывают путешествие.</p></div>';
}
export function habitatMarkup(id,esc,btn){const h=habitatById(id);if(!h)return "";return '<div class="wildlife-panel"><p>'+esc(regions[h.region].name)+(h.kind==="herd"?" · Стоянка и стадо":h.kind==="farm"?" · Хозяйство":h.kind==="shore"?" · Прибрежное угодье":"")+'</p><div class="wildlife-list">'+[...new Set(h.members)].map(id=>'<span>'+esc(speciesById(id).name)+'</span>').join("")+'</div>'+btn("Показать на карте","wildlife-focus:"+h.id,"btn")+btn("Бестиарий","wildlife")+'</div>';}
export function creatureMarkup(id,now,nearby,esc,btn){const w=wildlifeById(id);if(!w)return "";const m=wildlifeMotion(w,now),s=speciesById(w.species),local=nearby.find(e=>e.id===id),awareness=creatureAwareness(m,now);return '<div class="wildlife-panel"><p>'+esc(s.habitat)+' · '+esc(s.temperament)+'</p><p>'+esc(m.behavior)+'</p>'+(m.goal?'<div class="wildlife-list"><span>Цель: '+esc(m.goal.label)+'</span><span>'+esc(m.goal.reason)+'</span><span>'+esc(m.weather)+'</span></div>':'')+(m.migration?'<p>Сезонное угодье: '+esc(({winter:'зимнее',spring:'весеннее',summer:'летнее',autumn:'осеннее'})[m.migration.season])+'</p>':'')+(awareness?'<p>Реакция на окружение: '+esc(awareness.label)+' · '+esc(awareness.name)+'</p>':'')+(m.social?'<p>'+esc(m.social)+'</p>':"")+(local?.reaction?'<p>Реакция: '+esc(local.reaction.label)+'</p>':"")+'<p class="subtle">'+esc(habitatById(w.habitat).name)+'</p>'+(nearby.some(e=>e.id===id)?btn("Записать наблюдение","wildlife-observe:"+id,"btn"):'<p class="subtle">Вне поля зрения персонажа.</p>')+btn("Бестиарий","wildlife")+'</div>';}
