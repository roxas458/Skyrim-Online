import {stations,stationById,recipes,enchantments,enchantmentById,craftPlan,planStatus,atStation,gearState,upgradeNames} from "../crafting.js";
import {goods,currentLocation} from "../world.js";
import {equipment,availableCount} from "../settlements.js";
import {skillValue,skillName} from "../character.js";
import {interiorRoom,objectsFor} from "../interiors.js";
import {itemArt} from "../item-art.js";
import {enhancedValue,reservedGear} from "../data/crafting.js";
export function craftingDirectory(h,now,esc,btn){
 const b=interiorRoom(h),location=currentLocation(h);
 return '<div class="craft-directory"><p>Ремесленные станции находятся внутри магазинов девяти столиц. Подойди к нужному предмету в помещении.</p>'+stations.map(s=>'<article><i aria-hidden="true">'+s.symbol+'</i><div><b>'+esc(s.name)+'</b><small>'+esc(s.description)+'</small></div>'+(b?.kind==="shop"?btn(atStation(h,s.id,now)?"Открыть":"Подойти","interior-object:"+objectsFor(b).find(o=>o.action==="crafting:"+s.id).id):"")+'</article>').join("")+(!b&&location&&location.id===h.place?btn("Найти магазин","building:"+location.id+"-shop","btn"):"")+(b?btn("Вернуться в помещение","interior-return"):"")+'</div>';
}
export function craftingMarkup(h,station,now,esc,btn,selection=null){
 const s=stationById(station),owned=goods.filter(g=>h.inventory?.[g.id]>0&&Object.hasOwn(equipment,g.id)),plans=[];
 if(station==="forge"||station==="alchemy"){for(const r of recipes.filter(r=>r.station===station)){const p=craftPlan(h,station,r.item);if(p)plans.push(p);}}
 else for(const g of owned){
  if(station==="enchanting"){for(const e of enchantments){const p=craftPlan(h,station,g.id,e.id);if(p)plans.push(p);}}
  else {const p=craftPlan(h,station,g.id);if(p)plans.push(p);}
 }
 const key=p=>p.item+":"+(p.enchantment||"none"),chosen=plans.find(p=>key(p)===selection)||plans[0],status=planStatus(h,chosen,now);
 const item=chosen&&goods.find(g=>g.id===chosen.item),state=item&&gearState(h,item.id),eq=item&&equipment[item.id];
 const effect=chosen?.enchantment&&enchantmentById(chosen.enchantment);
 const preview=chosen?'<div class="craft-art">'+itemArt(item.id)+'</div><h3>'+esc(chosen.name)+'</h3>'+(chosen.operation==="upgrade"?'<p>'+esc(upgradeNames[state.rank])+' → '+esc(upgradeNames[chosen.rank])+'</p><p>Характеристика: '+enhancedValue(h,item.id,eq.armor||eq.damage)+' → '+Math.round((eq.armor||eq.damage)*(1+chosen.rank*.12))+'</p>':effect?'<p>'+esc(effect.name)+' · восстановление '+esc(({health:"здоровья",magicka:"магии",stamina:"выносливости"})[effect.stat])+' +10%</p>':'')+'<div class="craft-materials"><h4>Материалы</h4>'+Object.entries(chosen.requires).map(([id,n])=>'<p class="'+(availableCount(h,id)>=n?"":"missing")+'"><span>'+esc(goods.find(g=>g.id===id)?.name||id)+'</span><b>'+availableCount(h,id)+' / '+n+'</b></p>').join("")+'</div><p>Требуемый навык: '+chosen.required+' · '+esc(status.reason)+'</p>'+(status.ok?btn(chosen.operation==="create"?"Изготовить":chosen.operation==="upgrade"?"Улучшить":"Зачаровать","craft-execute:"+station+":"+key(chosen),"btn"):""):'<p>Нет доступных предметов для этой станции.</p>';
 return '<div class="craft-studio"><header><b>'+esc(skillName(s.skill))+' '+skillValue(h,s.skill)+'</b><span>'+esc(s.description)+'</span></header><nav class="craft-tabs">'+stations.map(tab=>btn(tab.name,"crafting:"+tab.id,tab.id===station?"btn":"outline")).join("")+'</nav><div class="craft-columns"><div class="craft-list">'+(plans.map(p=>{const a=planStatus(h,p,now);return '<button class="craft-row '+(p===chosen?"selected ":"")+(a.ok?"":"locked")+'" data-do="craft-select:'+station+":"+key(p)+'"><span>'+esc(p.name)+(p.enchantment?" · "+esc(enchantmentById(p.enchantment).name):"")+'</span><small>'+esc(a.reason)+'</small></button>';}).join("")||"<p>Нет рецептов.</p>")+'</div><div class="craft-preview">'+preview+'</div></div>'+(station==="enchanting"?'<div class="craft-resets"><h4>Личные улучшения</h4><p>Один улучшенный экземпляр каждого вида закреплён за героем. Снять все улучшения можно без возврата ресурсов.</p>'+owned.filter(g=>reservedGear(h,g.id)).map(g=>btn("Снять: "+g.name,"craft-remove:"+g.id)).join("")+'</div>':"")+'<footer>'+btn("Станции","craft-directory")+btn("Закрыть","close")+'<span>Изготовлено: '+(h.crafted||0)+'</span></footer></div>';
}
