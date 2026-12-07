import {provincePanel} from "./province-view.js";
import {factionMarkup} from "./war-immersion-view.js";
import {regionalPresenceMarkup} from "./war-presence-view.js";
import {campaignRecord,campaignReason,warChapters} from "../war-campaign.js";
import {provinceCondition} from "../provinces.js";
import {cities,city,currentLocation,goods} from "../world.js";
import {WAR_SIDES,WAR_MISSIONS,WAR_DAILY_LIMIT,warSide,warRank,warRecord,holdControl,warMissionReason} from "../civil-war.js";
const names={legion:"Империя",stormcloaks:"Братья Бури",neutral:"Нейтральное владение"};
const cls=score=>holdControl(score);
export function warHoldMarkup(data,hold,esc,btn){
 const p=data?.holds?.[hold];if(!p)return "";
 return '<div class="war-hold-info '+cls(p.score)+'"><small>ГРАЖДАНСКАЯ ВОЙНА</small><b>'+esc(names[cls(p.score)])+'</b><small>Устойчивость '+p.stability+'/100</small>'+btn("Кампания","civil-war:"+hold)+'</div>';
}
export function civilWarMarkup(hero,data,hold,now,esc,btn){
 if(!data)return '<p>Состояние кампании ещё не получено.</p>'+btn("Обновить","civil-war");
 const side=warSide(hero),r=warRecord(hero,data.day),local=currentLocation(hero)?.id,selected=city(hold)||city(local)||city("whiterun"),h=data.holds[selected.id];
 const map='<div class="war-map" role="group" aria-label="Политическая карта владений">'+cities.map(c=>{const p=data.holds[c.id];return '<button class="war-pin '+cls(p.score)+(c.id===selected.id?" active":"")+'" type="button" style="left:'+c.x+'%;top:'+c.y+'%" data-do="civil-war:'+c.id+'" title="'+esc(c.name)+'"><i aria-hidden="true">◆</i><span>'+esc(c.name)+'</span></button>';}).join("")+'</div>';
 const standings='<div class="war-totals">'+Object.entries(data.totals).map(([id,n])=>'<div class="'+id+'"><b>'+n+'</b><small>'+esc(names[id])+'</small></div>').join("")+'</div>';
 const missionList=Object.entries(WAR_MISSIONS).map(([id,m])=>{const reason=warMissionReason(hero,data,selected.id,id,now);return '<article class="war-mission"><h4>'+esc(m.name)+'</h4><p>'+esc(m.description)+'</p><small>Опыт +'+m.xp+(m.points&&data.phase==="campaign"&&side!=="neutral"?' · Влияние +'+m.points:"")+(m.stability>0?' · Устойчивость +'+m.stability:"")+(m.treasury?' · Казна +'+m.treasury:"")+'</small>'+(reason?'<p class="subtle">'+esc(reason)+'</p>':btn("Выполнить","civil-war-mission:"+selected.id+":"+id,"btn"))+'</article>';}).join("");
 const history=data.history.slice().reverse().map(e=>'<p><small>День '+e.day+'</small> '+esc(e.type==="victory"?names[e.side]+" завершает кампанию":city(e.hold)?.name+" · "+names[e.side])+'</p>').join("");
 return '<section class="civil-war"><header><small>4Э · ХРОНИКИ КОНФЛИКТА</small><h3>Гражданская война</h3><p>'+esc(data.phase==="campaign"?"Общая кампания":"Восстановление · "+names[data.winner])+'</p></header>'+standings+map+'<p class="subtle">Контроль: влияние ≥25 в пользу стороны. Победа: '+(data.campaignMode==="chapters"?"завершение финальной главы при контроле семи владений.":"семь владений три игровых дня подряд или начало сюжетной кампании.")+'</p>'+(data.streak.side?'<p>Устойчивое большинство: '+esc(names[data.streak.side])+' · '+data.streak.days+' / 3 дня</p>':"")+'<div class="war-personal"><h3>Твоя служба</h3><p>'+esc(WAR_SIDES[side].name)+' · '+esc(warRank(r.total))+'</p><p>Заслуги '+r.total+' · Помощь жителям '+r.service+' · Поручения сегодня '+r.done.length+'/'+WAR_DAILY_LIMIT+'</p>'+(side==="neutral"?btn("Имперский легион","guild-info:legion")+btn("Братья Бури","guild-info:stormcloaks"):"")+'</div>'+campaignMarkup(hero,data,esc,btn)+'<h3>'+esc(selected.name)+'</h3>'+factionMarkup(data,selected.id,esc)+provincePanel(provinceCondition(data,selected.id),selected.id,esc,btn)+regionalPresenceMarkup(data,selected.id,esc,btn)+'<div class="war-influence"><span>Братья Бури</span><span>Империя</span><div><i style="left:'+((h.score+100)/2)+'%"></i></div></div><p>Баланс влияния: '+h.score+' · Вкладов '+h.contributions+' · Помощь '+h.relief+'</p>'+btn("На карте","locate:"+selected.id)+'<h3>Поручения владения</h3>'+missionList+'<h3>Хроника кампании</h3>'+(history||'<p class="subtle">Принадлежность владений пока не менялась.</p>')+'<div class="dlg-actions">'+btn("Обновить","civil-war:"+selected.id)+btn("Закрыть","close")+'</div></section>';
}

export function campaignMarkup(hero,state,esc,btn){
 const r=campaignRecord(hero),chapters=warChapters(r.side);
 if(!chapters.length)return '<section class="war-campaign"><h3>Выбор стороны</h3><p>Вступи в Имперский легион в Солитьюде или в Братья Бури в Виндхельме.</p>'+btn("Солитьюд","guild-info:legion")+btn("Виндхельм","guild-info:stormcloaks")+'</section>';
 const c=r.next,reason=c?campaignReason(hero,state,c.id):null;
 return '<section class="war-campaign"><small>ЛИЧНАЯ КАМПАНИЯ</small><h3>'+esc(r.rank)+'</h3><progress max="'+chapters.length+'" value="'+r.completed+'"></progress><p>Главы: '+r.completed+' / '+chapters.length+'</p>'+
 (c?'<article class="war-mission"><h4>'+esc(c.title)+'</h4><p>Место главы: '+esc(city(c.hold).name)+'</p>'+btn("На карте","locate:"+c.hold)+(reason?'<p class="subtle">'+esc(reason)+'</p>':btn("Завершить главу","civil-war-chapter:"+c.id,"btn"))+'</article>':'<p>Личная кампания завершена.</p>')+
 '<details><summary>Журнал кампании</summary>'+chapters.map((step,i)=>'<div class="war-chapter-row"><span>'+esc(step.title)+'</span><small>'+esc(i<r.completed?"Завершено":i===r.completed?"Текущая глава":"Закрыто")+'</small></div>').join("")+'</details></section>';
}
