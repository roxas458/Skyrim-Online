import {dungeons,dungeonById,dungeonSummary,dungeonProgress,canEnterDungeon,runeNames,runeSymbols} from "../dungeons.js";
import {site} from "../locations.js";
export const dungeonThemes={nord:"Нордская гробница",dwemer:"Двемерские руины",cave:"Природная пещера"};
export function dungeonDirectory(h,esc,btn){
 return '<div class="dungeon-directory"><p>10 подземелий · 30 уровней. Сундуки содержат прежние награды и тематическую находку. Посети вход на карте, чтобы начать исследование.</p>'+dungeons.map(d=>{
 const p=dungeonSummary(h,d);return '<article><div><small>'+esc(dungeonThemes[d.theme])+'</small><b>'+esc(d.name)+'</b><small>Печати '+p.solved+'/3 · Сундуки '+p.claimed+'/3'+(p.complete?" · Исследовано":"")+'</small></div>'+btn(canEnterDungeon(h,d.id)?"Войти":"Карта",canEnterDungeon(h,d.id)?"dungeon-enter:"+d.id:"dungeon-focus:"+d.id)+'</article>';
 }).join("")+'</div>';
}
export function dungeonOverview(h,d,esc,btn){
 const p=dungeonSummary(h,d);
 return '<div class="dungeon-overview"><p>'+esc(dungeonThemes[d.theme])+' · 3 уровня</p><p>Разгадано печатей: '+p.solved+'/3 · Найдено сундуков: '+p.claimed+'/3</p>'+d.floors.map(r=>'<div class="row"><span>'+esc(r.name)+'</span><small>'+ (dungeonProgress(h,r).claimed?"Исследован":dungeonProgress(h,r).solved?"Печать открыта":"Не исследован")+'</small></div>').join("")+'<div class="dlg-actions">'+(canEnterDungeon(h,d.id)?btn("Войти в подземелье","dungeon-enter:"+d.id,"btn"):btn("Показать вход","dungeon-focus:"+d.id))+btn("Все подземелья","dungeon-directory")+'</div></div>';
}
export function dungeonClue(r,esc,btn){
 return '<div class="rune-clue"><p>На каменной плите высечены три знака. Активируй их в указанном порядке.</p><div>'+r.runes.map(id=>'<span><i>'+runeSymbols[id]+'</i><b>'+esc(runeNames[id])+'</b></span>').join("")+'</div>'+btn("Продолжить исследование","close","btn")+'</div>';
}
export function dungeonFloorMap(r,h,esc){
 const p=dungeonProgress(h,r),d=dungeonById(r.dungeon);
 return '<div class="dungeon-map-key"><b>'+esc(d.name)+'</b><small>'+esc(dungeonThemes[d.theme])+'</small><div class="dungeon-floors">'+d.floors.map(f=>'<span class="'+(f.floor===r.floor?"current ":"")+(dungeonProgress(h,f).claimed?"claimed":"")+'">'+(f.floor+1)+'</span>').join("")+'</div><small>Печать: '+(p.solved?"открыта":p.step+"/3")+' · Сундук: '+(p.claimed?"пуст":"не исследован")+'</small><small class="dungeon-peer-count"></small></div>';
}
