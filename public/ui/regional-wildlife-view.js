import {habitats,regionalPopulation,speciesById,wildlifeSymbol} from "../wildlife.js";
import {behaviourLabels} from "../wildlife-behaviour.js";
export function regionalWildlifeMarkup(hold,now,esc,btn){
 const p=regionalPopulation(now).find(r=>r.region===hold);
 if(!p)return "";
 return '<details class="wildlife-panel"><summary>Животные и существа владения · '+p.total+'</summary><p class="subtle">Региональные популяции; отдельные существа видны при приближении карты. Активны сейчас: '+p.active+'. Сезонные угодья: '+p.migratory+' · в укрытии: '+p.sheltered+'.</p><div class="wildlife-list">'+Object.entries(p.activities).map(([id,count])=>'<span>'+esc(behaviourLabels[id])+' <b>'+count+'</b></span>').join("")+'</div><div class="wildlife-list">'+Object.entries(p.species).map(([id,count])=>'<span>'+esc(wildlifeSymbol(id))+' '+esc(speciesById(id).name)+' <b>'+count+'</b></span>').join("")+'</div>'+habitats.filter(h=>h.region===hold&&h.kind==="herd").map(h=>btn(h.name,"wildlife-habitat:"+h.id)).join("")+btn("Бестиарий","wildlife")+'</details>';
}
