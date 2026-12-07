import {survivalAt,survivalFood,survivalCanSprint} from "../survival.js";
import {goods} from "../world.js";
const names={hunger:"Голод",fatigue:"Усталость",cold:"Холод"};
export function survivalMeters(hero,now){
 const s=survivalAt(hero,now);
 if(!s.enabled)return "";
 return '<div class="survival-meters">'+Object.entries(names).map(([id,name])=>'<div class="survival-meter"><span>'+name+'</span><div><i style="width:'+Math.round(s[id])+'%" class="'+(s[id]>=70?"high":"")+'"></i></div><b>'+Math.round(s[id])+'</b></div>').join("")+'</div>';
}
export function survivalDialog(hero,{now,esc,btn,shell}){
 const s=survivalAt(hero,now()),food=goods.filter(g=>survivalFood(g.id)>0&&(hero.inventory[g.id]||0)>0);
 const intro='<p>Необязательный режим персонажа. Голод, усталость и холод меняются во время путешествия. Высокие значения замедляют восстановление игровых характеристик и ограничивают бег. Нет смерти от этих показателей.</p>';
 const inventory=s.enabled?'<h3>Провизия</h3>'+(food.length?food.map(g=>'<div class="row"><span>'+esc(g.name)+' × '+hero.inventory[g.id]+'</span>'+btn("Использовать","survival-food:"+g.id)+'</div>').join(""):"<p>В сумке нет еды. Провизия продаётся на рынках и в тавернах.</p>")+'<h3>Отдых</h3><p>Таверна и собственный дом восстанавливают силы. Походный лагерь требует дорожный набор.</p><div class="dlg-actions">'+btn("Походный отдых","survival-camp")+btn("Закрыть","close")+'</div>':"";
 shell("Режим выживания",intro+(s.enabled?survivalMeters(hero,now()):'<p>Сейчас: обычный режим.</p>')+'<div class="dlg-actions">'+btn(s.enabled?"Выключить режим":"Включить режим","survival-toggle","btn")+'</div>'+inventory,"Путешествие");
}
