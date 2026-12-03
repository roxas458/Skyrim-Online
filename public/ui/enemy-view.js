import {enemyTypes} from "../data/enemies.js";
import {races,city} from "../world.js";
export function enemyDirectory(data,esc,btn){
 if(!data)return '<p>Ожидание серверных данных.</p>';
 return '<section class="enemy-panel"><header><small>НАСЕЛЕНИЕ МИРА</small><h3>Опасные места Скайрима</h3><p>'+data.siteCount+' мест · '+data.total+' персонажей и существ</p></header><p>Это первая версия населения. Пока существа присутствуют на карте, но не преследуют героя и не вступают в бой.</p><h3>В окрестностях</h3>'+(data.nearby.map(g=>'<div class="enemy-row"><div><b>'+esc(g.name)+'</b><small>'+esc(city(g.hold)?.hold||"")+' · '+g.members.length+' существ</small></div>'+btn("Сведения","enemy-site:"+g.site)+'</div>').join("")||'<p class="subtle">Рядом нет групп. Посети руины, пещеры или заброшенные лагеря.</p>')+'<h3>Виды противников</h3>'+Object.values(enemyTypes).map(e=>'<div class="enemy-row"><i>'+e.symbol+'</i><div><b>'+esc(e.name)+'</b><small>'+esc(e.habitat)+'</small></div><b>'+Number(data.counts[e.id]||0)+'</b></div>').join("")+'</section>';
}
export function enemySiteMarkup(data,id,esc,btn){
 const g=data?.nearby?.find(g=>g.site===id);
 if(!g)return '<p>Группа больше не находится рядом. Подойди к месту и обнови карту.</p>'+btn("Все виды","enemy-directory");
 return '<section class="enemy-panel"><header><small>МЕСТНОЕ НАСЕЛЕНИЕ</small><h3>'+esc(g.name)+'</h3><p>'+g.members.length+' персонажей и существ</p></header>'+g.members.map(m=>{const e=enemyTypes[m.type];return '<article class="enemy-row"><i>'+e.symbol+'</i><div><b>'+esc(m.name)+'</b><small>'+esc(e.name)+(m.race!==null?' · '+esc(races[m.race][0]):"")+' · Уровень '+m.level+'</small>'+(m.role?'<small>'+esc(m.role)+' · '+esc(m.equipment)+'</small>':"")+'</div></article>';}).join("")+'<p class="subtle">Состав обновляется по серверному расписанию. Боевые взаимодействия пока недоступны.</p>'+btn("На карте","locate:"+g.site)+btn("Все виды","enemy-directory")+'</section>';
}
export function createEnemyMap({layer,data,visible}){
 let last=null;
 return {render(){const groups=visible()?data()?.nearby||[]:[],signature=groups.map(g=>g.site+":"+g.members.map(m=>m.id).join(",")).join("|");if(signature===last)return;last=signature;
 const nodes=new Map([...layer.children].map(n=>[n.dataset.site,n]));
 const ids=new Set(groups.map(g=>g.site));for(const [id,n] of nodes)if(!ids.has(id))n.remove();
 for(const g of groups){let n=nodes.get(g.site);if(!n){n=document.createElement("button");n.type="button";n.className="enemy-pin";n.dataset.site=g.site;n.dataset.do="enemy-site:"+g.site;layer.append(n);}n.style.left=g.position.x+"%";n.style.top=g.position.y+"%";n.textContent="◇ "+g.members.length;n.title=g.name+" · противники";n.setAttribute("aria-label",n.title);}
 }};
}
