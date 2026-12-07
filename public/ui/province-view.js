import {location,currentLocation} from "../world.js";
import {factionMarkup} from "./war-immersion-view.js";
import {regionalPresenceMarkup} from "./war-presence-view.js";
import {provinceCondition,provinceSettlements,provinceDialogue} from "../provinces.js";
import {WAR_MISSIONS,WAR_SIDES,warMissionReason,warSide} from "../civil-war.js";
const label=p=>WAR_SIDES[p.control].name;
export function provincePanel(p,place,esc,btn){
 if(!p)return "";
 return '<section class="province-panel '+esc(p.status)+'"><small>ЖИЗНЬ ВЛАДЕНИЯ · '+esc(label(p))+'</small><h3>'+esc(p.title)+'</h3><p>'+esc(p.text)+'</p><div class="row"><span>Ярл по реестру</span><b>'+esc(p.jarl||"—")+'</b></div><div class="row"><span>Устойчивость</span><b>'+p.stability+' / 100</b></div><progress max="100" value="'+p.stability+'"></progress>'+(p.treasuryDelta||p.prosperityDelta?'<p class="subtle">Суточное влияние на хозяйство: казна '+(p.treasuryDelta>0?"+":"")+p.treasuryDelta+' · процветание '+(p.prosperityDelta>0?"+":"")+p.prosperityDelta+'</p>':"")+btn("Местные дела","civil-war-local:"+place)+'</section>';
}
export function provinceNpcMarkup(data,npc,motion,esc,btn){
 const reply=provinceDialogue(data,npc,motion);if(!reply)return "";
 return '<section class="province-panel"><h3>Вести гражданской кампании</h3><p>«'+esc(reply)+'»</p>'+btn("Местные дела","civil-war-local:"+motion.place)+'</section>';
}
export function provinceLocalMarkup(hero,data,place,now,esc,btn){
 const p=provinceCondition(data,place),loc=location(place);
 if(!p||!loc||!provinceSettlements(p.hold).some(s=>s.id===place))return '<p>Поселение не найдено.</p>'+btn("Кампания","civil-war");
 const side=warSide(hero);
 const missions=Object.entries(WAR_MISSIONS).filter(([id,m])=>m.local||place===p.hold).map(([id,m])=>{const reason=warMissionReason(hero,data,p.hold,id,now,place);return '<article class="war-mission"><h4>'+esc(m.name)+'</h4><p>'+esc(m.description)+'</p><small>Опыт +'+m.xp+(m.treasury?' · Казна +'+m.treasury:"")+(m.food?' · Запасы пищи +'+m.food:"")+(m.materials?' · Материалы +'+m.materials:"")+'</small>'+(reason?'<p class="subtle">'+esc(reason)+'</p>':btn("Выполнить","civil-war-mission:"+p.hold+":"+id+":"+place,"btn"))+'</article>';}).join("");
 const contacts=p.contacts.map(c=>'<div class="province-contact"><b>'+esc(c.name)+'</b><small>'+esc(WAR_SIDES[c.side].name)+' · '+(c.side===p.control?"Действующее представительство":"Региональный представитель")+'</small>'+btn("Штаб-квартира","guild-info:"+c.side)+'</div>').join("");
 return '<section class="civil-war province-local"><header><small>МЕСТНОЕ ПРЕДСТАВИТЕЛЬСТВО</small><h3>'+esc(loc.name)+'</h3><p>'+esc(WAR_SIDES[side].name)+'</p></header>'+factionMarkup(data,place,esc)+provincePanel(p,place,esc,btn)+regionalPresenceMarkup(data,p.hold,esc,btn)+'<h3>Представители владения</h3><p class="subtle">Персонажи местного реестра, не отдельные жители на карте.</p>'+contacts+'<h3>Поручения общины</h3>'+missions+'<h3>Другие поселения владения</h3><div class="province-settlements">'+provinceSettlements(p.hold).map(s=>btn(s.name,"civil-war-local:"+s.id)).join("")+'</div><div class="dlg-actions">'+btn("На карте","locate:"+place)+btn("Кампанию","civil-war:"+p.hold)+'</div></section>';
}
