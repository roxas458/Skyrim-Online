import {lootMarkup,recoveryMarkup} from "./loot-view.js";
import {equipmentSummary} from "../enemy-equipment.js";
import {canStartEnemyChallenge,enemyChallengeDone} from "../enemy-challenges.js";
import {enemyActivities} from "../data/enemy-behavior.js";
import {enemyTypes} from "../data/enemies.js";
import {races,city} from "../world.js";
export function enemyDirectory(data,esc,btn){
 if(!data)return '<p>Ожидание серверных данных.</p>';
 return '<section class="enemy-panel"><header><small>НАСЕЛЕНИЕ МИРА</small><h3>Опасные места Скайрима</h3><p>'+data.siteCount+' внешних мест · '+(data.roadCount||0)+' дорожных групп · '+data.total+' существ снаружи · '+(data.roomCount||0)+' населённых помещений</p></header><p>Существа живут по общему времени мира: перемещаются между местами отдыха, пережидают непогоду и общаются. Доступны общие пошаговые встречи.</p><h3>В окрестностях</h3>'+(data.nearby.map(g=>'<div class="enemy-row"><div><b>'+esc(g.name)+'</b><small>'+esc(city(g.hold)?.hold||"")+' · '+g.members.length+' существ</small></div>'+btn("Сведения","enemy-site:"+g.site)+'</div>').join("")||'<p class="subtle">Рядом нет групп. Посети руины, пещеры или заброшенные лагеря.</p>')+'<h3>Виды противников</h3>'+Object.values(enemyTypes).map(e=>'<div class="enemy-row"><i>'+e.symbol+'</i><div><b>'+esc(e.name)+'</b><small>'+esc(e.habitat)+'</small></div><b>'+Number(data.counts[e.id]||0)+'</b></div>').join("")+'</section>';
}
export function enemySiteMarkup(data,id,esc,btn,hero=null,now=data?.sampledAt){
 const g=data?.room?.building===id?data.room:data?.nearby?.find(g=>g.site===id);
 if(!g)return '<p>Группа больше не находится рядом. Подойди к месту и обнови карту.</p>'+btn("Все виды","enemy-directory");
 return '<section class="enemy-panel"><header><small>МЕСТНОЕ НАСЕЛЕНИЕ</small><h3>'+esc(g.name)+'</h3><p>'+g.members.length+' персонажей и существ</p></header>'+g.members.map(m=>{const e=enemyTypes[m.type];return '<article class="enemy-row"><i>'+e.symbol+'</i><div><b>'+esc(m.name)+'</b><small>'+esc(e.name)+(m.race!==null?' · '+esc(races[m.race][0]):"")+' · Уровень '+m.level+'</small><small class="enemy-activity">'+esc(enemyActivities[m.activity]||enemyActivities.idle)+'</small>'+(m.routine?'<small>Занятие: '+esc(enemyActivities[m.routine.activity]||enemyActivities.idle)+' · '+esc(m.routine.reason)+'</small>':'')+(m.routine?.conversation?'<small>Разговор с '+esc(m.routine.conversation.partnerName)+': '+esc(m.routine.conversation.line)+'</small>':'')+(m.role?'<small>'+esc(m.role)+'</small>':"")+(m.equipment?'<small>'+esc(m.equipment)+'</small>':"")+equipmentSummary(m.loadout).map(item=>'<small class="enemy-equipment">'+esc(item.slot)+': '+esc(item.name)+'</small>').join("")+(m.shared?'<small>Общая энергия '+m.shared.points+'/'+m.shared.maxPoints+' · вкладов '+m.shared.contributors+'</small>':"")+recoveryMarkup(m.respawnAt,now,esc)+lootMarkup(m.shared?.reward,esc)+'</div>'+(m.shared?.complete?(m.shared.contributed&&!m.shared.claimed?btn("Получить награду","enemy-claim:"+m.id,"btn"):"<small>Общая встреча завершена</small>"):enemyChallengeDone(hero,m.id,data.epoch)?'<small>Пройдено</small>':canStartEnemyChallenge(hero,m,data.epoch,now)?btn("Начать встречу","enemy-challenge:"+m.id,"btn"):"")+'</article>';}).join("")+'<p class="subtle">Состав обновляется по серверному расписанию. Положение и активность синхронизируются; встречи начинаются по выбору игрока.</p>'+(g.building?btn("Вернуться в зал","close"):btn("На карте",g.road?"enemy-focus:"+g.site:"locate:"+g.site))+btn("Все виды","enemy-directory")+'</section>';
}
export function createEnemyMap({layer,data,visible}){
 let last=null,shown=false;
 return {render(){const packet=visible()?data():null;
 if(packet===last&&shown===!!packet)return;last=packet;shown=!!packet;
 const groups=packet?.nearby||[],members=groups.flatMap(g=>g.members.filter(m=>!m.shared?.complete&&!(m.respawnAt>packet.sampledAt)).map(m=>({...m,site:g.site,siteName:g.name})));
 const nodes=new Map([...layer.children].map(n=>[n.dataset.enemy,n]));
 const ids=new Set(members.map(m=>m.id));for(const [id,n] of nodes)if(!ids.has(id))n.remove();
 for(const m of members){let n=nodes.get(m.id);if(!n){n=document.createElement("button");n.type="button";n.className="enemy-pin";n.dataset.enemy=m.id;n.dataset.do="enemy-site:"+m.site;layer.append(n);}
 const e=enemyTypes[m.type];n.style.left=m.position.x+"%";n.style.top=m.position.y+"%";n.textContent=e.symbol;n.dataset.activity=m.activity||"idle";n.title=m.name+" · "+e.name+" · "+(enemyActivities[m.activity]||enemyActivities.idle)+(m.routine?" · "+m.routine.reason:"");n.setAttribute("aria-label",n.title);}
 }};
}
