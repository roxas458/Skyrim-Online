import {roles} from "../npcs.js";
import {residentAppearance} from "../npc-appearance.js";
import {avatarSvg} from "../art/avatar.js";
import {races} from "../world.js";
export const RESIDENT_PAGE_SIZE=12;
export function populationPage(list,role="all",page=0){
 const available=[...new Set(list.map(n=>n.role))].sort((a,b)=>roles[a].name.localeCompare(roles[b].name,"ru"));
 if(!available.includes(role))role="all";
 const filtered=list.filter(n=>role==="all"||n.role===role);
 const pages=Math.max(1,Math.ceil(filtered.length/RESIDENT_PAGE_SIZE));
 const index=Math.max(0,Math.min(pages-1,Number.isSafeInteger(page)?page:0));
 return {available,role,index,pages,total:filtered.length,items:filtered.slice(index*RESIDENT_PAGE_SIZE,(index+1)*RESIDENT_PAGE_SIZE)};
}
export function residentPortrait(n,esc,large=false){
 if(!n.generated&&!n.storyCharacter&&!n.canonical&&!Number.isInteger(n.race))return '<span class="npc-seal'+(large?" large":"")+'">'+esc(n.name.slice(0,1))+'</span>';
 const {race,appearance}=residentAppearance(n);
 return '<span class="npc-portrait'+(large?" large":"")+'" title="'+esc(races[race][0])+'">'+avatarSvg(race,appearance,"resident-"+n.id)+'</span>';
}
export function residentFilters(page,esc,btn){
 return '<details class="npc-professions" '+(page.role!=="all"?"open":"")+'><summary>Профессии · '+(page.role==="all"?"Все":esc(roles[page.role].name))+'</summary><div class="npc-filter-buttons">'+btn("Все","npc-list:all:0")+page.available.map(role=>btn(roles[role].name,"npc-list:"+role+":0")).join("")+'</div></details>';
}
export function residentPagination(page,btn){
 return '<div class="npc-pagination">'+(page.index>0?btn("‹ Назад","npc-list:"+page.role+":"+(page.index-1)):"<span></span>")+'<span>Страница '+(page.index+1)+' / '+page.pages+' · '+page.total+'</span>'+(page.index+1<page.pages?btn("Далее ›","npc-list:"+page.role+":"+(page.index+1)):"<span></span>")+'</div>';
}
export function populationSummary(s,esc){
 return '<h3>Население и профессии</h3><div class="row"><span>Приписано к поселению</span><b>'+s.homeTotal+'</b></div><div class="row"><span>Сезонные работники в гостях</span><b>'+s.migrants+'</b></div><div class="population-professions">'+Object.entries(s.professions).sort((a,b)=>b[1]-a[1]||a[0].localeCompare(b[0])).map(([role,count])=>'<div class="row"><span>'+esc(roles[role].name)+'</span><b>'+count+'</b></div>').join("")+'</div>';
}
