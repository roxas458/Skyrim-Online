import {relationStrength} from "../npc-life.js";
import {householdFor,householdById,householdPresence,relationsFor} from "../households.js";
import {npcMotion,npcsPresent} from "../npc-movement.js";
import {roles} from "../npcs.js";
import {location} from "../world.js";
export function familyPanel(npc,time,esc,btn){
 const home=householdFor(npc.id);if(!home)return "";
 const rows=relationsFor(npc).map(({npc:n,kind})=>{const m=npcMotion(n,time),bond=relationStrength(npc,n,kind,time,npcMotion);return '<div class="household-member"><div><b>'+esc(n.name)+'</b><small>'+esc(bond.label)+' · '+bond.meetings+' встреч за 14 дней</small><small>'+esc(kind)+' · '+esc(m.place?location(m.place).name:"В дороге")+'</small></div>'+btn("Сведения","npc-map:"+n.id)+'</div>';}).join("");
 return '<section class="household-panel"><h3>Семья и знакомые</h3><div class="row"><span>'+esc(home.name)+'</span>'+btn("Домохозяйство","household:"+home.id)+'</div>'+rows+'</section>';
}
export function householdSummary(place,s,esc,btn){
 return '<h3>Домашние хозяйства</h3><div class="settlement-metrics"><div><small>Домохозяйств</small><b>'+s.households+'</b></div><div><small>С жильцами в поселении</small><b>'+s.occupiedHomes+'</b></div><div><small>На семейных встречах и прогулках</small><b>'+s.social+'</b></div></div><div class="dlg-actions">'+btn("Список домохозяйств","households:"+place)+'</div>';
}
export function householdDialog(key,{now,esc,btn,shell,notify}){
 const time=now(),id=key.slice(key.indexOf(":")+1);
 if(key.startsWith("households:")){
  const place=location(id);if(!place)return notify("Поселение не найдено.",true);
  const homes=householdPresence(id,npcsPresent(id,time));
  shell("Домохозяйства · "+place.name,(homes.length?homes.map(({household:h,present})=>'<div class="household-member"><div><b>'+esc(h.name)+'</b><small>В поселении '+present+' из '+h.members.length+'</small></div>'+btn("Открыть","household:"+h.id)+'</div>').join(""):"<p>Нет зарегистрированных домохозяйств.</p>")+'<div class="dlg-actions">'+btn("К поселению","settlement:"+id)+'</div>',"Жизнь поселения");return;
 }
 const home=householdById(id);if(!home)return notify("Домохозяйство не найдено.",true);
 const rows=home.members.map(n=>{const m=npcMotion(n,time);return '<div class="household-member"><div><b>'+esc(n.name)+'</b><small>'+esc(roles[n.role].name)+' · '+esc(m.place?location(m.place).name:"В дороге")+'</small><small>'+esc(m.activity)+'</small></div>'+btn("Сведения","npc-map:"+n.id)+'</div>';}).join("");
 shell(home.name,'<p>'+esc(location(home.place).name)+' · '+home.members.length+' взрослых жителей. Общее место проживания, семейные встречи и совместные хозяйственные расходы.</p>'+rows+'<div class="dlg-actions">'+btn("Найти жильё на карте","household-locate:"+home.id)+btn("Все домохозяйства","households:"+home.place)+btn("Обновить","household:"+home.id)+'</div>',"Домохозяйство");
}
