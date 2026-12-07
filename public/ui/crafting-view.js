import {stations,stationById,recipes,enchantments,enchantmentById,craftPlan,planStatus,atStation,gearState,upgradeNames} from "../crafting.js";
import {goods,currentLocation,city} from "../world.js";
import {equipment,availableCount} from "../settlements.js";
import {skillValue,skillName} from "../character.js";
import {interiorRoom,objectsFor} from "../interiors.js";
import {itemArt} from "../item-art.js";
import {enhancedValue,reservedGear} from "../data/crafting.js";
export function craftingDirectory(h,now,esc,btn){
 const b=interiorRoom(h),location=currentLocation(h);
 return '<div class="craft-directory"><p>Ремесленные станции находятся внутри магазинов девяти столиц. Подойди к нужному предмету в помещении.</p>'+stations.map(s=>'<article><i aria-hidden="true">'+s.symbol+'</i><div><b>'+esc(s.name)+'</b><small>'+esc(s.description)+'</small></div>'+(b?.kind==="shop"?btn(atStation(h,s.id,now)?"Открыть":"Подойти","interior-object:"+objectsFor(b).find(o=>o.action==="crafting:"+s.id).id):"")+'</article>').join("")+(!b&&location&&city(location.id)?btn("Найти магазин","building:"+location.id+"-shop","btn"):"")+(b?btn("Вернуться в помещение","interior-return"):"")+'</div>';
}
export const CRAFT_PAGE_SIZE=12;
export const craftFilters=Object.freeze({all:"Все",ready:"Доступные",weapons:"Оружие",equipment:"Экипировка",materials:"Материалы",potions:"Зелья",misc:"Прочее"});
export function craftingMarkup(h,station,now,esc,btn,selection=null,view={}){
 const s=stationById(station),owned=goods.filter(g=>h.inventory?.[g.id]>0&&Object.hasOwn(equipment,g.id)),plans=[];
 if(station==="forge"||station==="alchemy"){for(const r of recipes.filter(r=>r.station===station)){const p=craftPlan(h,station,r.item);if(p)plans.push(p);}}
 else for(const g of owned){
  if(station==="enchanting"){for(const e of enchantments){const p=craftPlan(h,station,g.id,e.id);if(p)plans.push(p);}}
  else {const p=craftPlan(h,station,g.id);if(p)plans.push(p);}
 }
 const key=p=>p.item+":"+(p.enchantment||"none"),index=new Map(goods.map(g=>[g.id,g]));
 const category=p=>{const c=index.get(p.item)?.category;return Object.hasOwn(craftFilters,c)?c:"misc";};
 const ready=p=>planStatus(h,p,now).ok;
 const counts={all:plans.length,ready:plans.filter(ready).length};
 for(const p of plans){const c=category(p);counts[c]=(counts[c]||0)+1;}
 const filter=Object.hasOwn(craftFilters,view.filter)?view.filter:"all";
 const filtered=plans.filter(p=>filter==="all"||filter==="ready"&&ready(p)||category(p)===filter);
 filtered.sort((a,b)=>a.required-b.required||a.name.localeCompare(b.name,"ru")||key(a).localeCompare(key(b)));
 const pages=Math.max(1,Math.ceil(filtered.length/CRAFT_PAGE_SIZE));
 const page=Math.max(0,Math.min(pages-1,Number.isSafeInteger(view.page)?view.page:0));
 const visible=filtered.slice(page*CRAFT_PAGE_SIZE,(page+1)*CRAFT_PAGE_SIZE);
 const selected=visible.find(p=>key(p)===selection)||visible[0];
 const quantity=selected?.operation==="create"&&(!selection||key(selected)===selection)&&[1,2,5,10].includes(view.quantity)?view.quantity:1;
 const chosen=selected&&craftPlan(h,station,selected.item,selected.enchantment,quantity),status=planStatus(h,chosen,now);
 const filterBar='<div class="craft-filter"><div class="craft-filter-row">'+Object.entries(craftFilters).filter(([id])=>id==="all"||id==="ready"||counts[id]).map(([id,label])=>btn(label+" · "+(counts[id]||0),"craft-filter:"+station+":"+id+":0",id===filter?"btn":"outline")).join("")+'</div><small>Показано '+visible.length+' из '+filtered.length+'</small></div>';
 const pager='<div class="craft-pagination">'+(page>0?btn("‹","craft-filter:"+station+":"+filter+":"+(page-1)):"<span></span>")+'<span>Страница '+(page+1)+' / '+pages+'</span>'+(page+1<pages?btn("›","craft-filter:"+station+":"+filter+":"+(page+1)):"<span></span>")+'</div>';
 const batch=chosen?.operation==="create"?'<div class="craft-batch"><small>Количество операций · результат '+chosen.output+' ед.</small><div>'+[1,2,5,10].map(n=>btn("×"+n,"craft-batch:"+station+":"+key(chosen)+":"+n,n===quantity?"btn":"outline")).join("")+'</div></div>':"";
 const item=chosen&&goods.find(g=>g.id===chosen.item),state=item&&gearState(h,item.id),eq=item&&equipment[item.id];
 const effect=chosen?.enchantment&&enchantmentById(chosen.enchantment);
 const preview=chosen?'<div class="craft-art">'+itemArt(item.id)+'</div><h3>'+esc(chosen.name)+'</h3>'+(chosen.operation==="upgrade"?'<p>'+esc(upgradeNames[state.rank])+' → '+esc(upgradeNames[chosen.rank])+'</p><p>Характеристика: '+enhancedValue(h,item.id,eq.armor||eq.damage)+' → '+Math.round((eq.armor||eq.damage)*(1+chosen.rank*.12))+'</p>':effect?'<p>'+esc(effect.name)+' · восстановление '+esc(({health:"здоровья",magicka:"магии",stamina:"выносливости"})[effect.stat])+' +'+Math.round(effect.bonus*100)+'%</p>':'')+batch+'<div class="craft-materials"><h4>Игровые ресурсы</h4>'+Object.entries(chosen.requires).map(([id,n])=>'<p class="'+(availableCount(h,id)>=n?"":"missing")+'"><span>'+esc(goods.find(g=>g.id===id)?.name||id)+'</span><b>'+availableCount(h,id)+' / '+n+'</b></p>').join("")+'</div><p>Требуемый навык: '+chosen.required+' · '+esc(status.reason)+'</p>'+(status.ok?btn(chosen.operation==="create"?"Изготовить":chosen.operation==="upgrade"?"Улучшить":"Зачаровать","craft-execute:"+station+":"+key(chosen)+":"+quantity,"btn"):""):'<p>Нет доступных предметов для этой станции.</p>';
 return '<div class="craft-studio"><header><b>'+esc(skillName(s.skill))+' '+skillValue(h,s.skill)+'</b><span>'+esc(s.description)+'</span></header><nav class="craft-tabs">'+stations.map(tab=>btn(tab.name,"crafting:"+tab.id,tab.id===station?"btn":"outline")).join("")+'</nav>'+filterBar+'<div class="craft-columns"><div class="craft-list">'+(visible.map(p=>{const a=planStatus(h,p,now);return '<button class="craft-row '+(selected&&key(p)===key(selected)?"selected ":"")+(a.ok?"":"locked")+'" data-do="craft-select:'+station+":"+key(p)+'"><span>'+esc(p.name)+(p.enchantment?" · "+esc(enchantmentById(p.enchantment).name):"")+'</span><small>'+esc(a.reason)+'</small></button>';}).join("")||"<p>Нет рецептов в этой категории.</p>")+pager+'</div><div class="craft-preview">'+preview+'</div></div>'+(station==="enchanting"?'<div class="craft-resets"><h4>Личные улучшения</h4><p>Один улучшенный экземпляр каждого вида закреплён за героем. Снять все улучшения можно без возврата ресурсов.</p>'+owned.filter(g=>reservedGear(h,g.id)).map(g=>btn("Снять: "+g.name,"craft-remove:"+g.id)).join("")+'</div>':"")+'<footer>'+btn("Станции","craft-directory")+btn("Закрыть","close")+'<span>Изготовлено: '+(h.crafted||0)+'</span></footer></div>';
}
