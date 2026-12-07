import {knownLegendReports,legendReportsAt,reportLine} from "../dragonborn-reports.js";
import {location} from "../world.js";
export function legendJournal(h,esc){
 const entries=knownLegendReports(h);
 return '<details class="world-canon"><summary>Личный журнал слухов · '+entries.length+'</summary><p class="subtle">Записи появляются после личного разговора с жителем. Слухи не равны доказательствам.</p>'+entries.map(r=>'<article><h4>'+esc(r.title)+'</h4><small>'+esc(r.kind+" · "+location(r.place).name)+'</small><p>'+esc(reportLine(r))+'</p></article>').join("")+(entries.length?"":"<p>Пока нет записей. Спроси жителя о Драконорождённом.</p>")+'</details>';
}
export function legendLocalPanel(place,now,esc){
 const entries=legendReportsAt(place,now);
 return entries.length?'<details class="world-canon"><summary>Слухи о Драконорождённом · '+entries.length+'</summary><p class="subtle">Темы местных разговоров; подробности узнавай у жителей.</p>'+entries.map(r=>'<div class="row"><span>'+esc(r.title)+'</span><small>'+esc(r.channel==="local"?"Местные вести":r.channel==="caravan"?"Обоз · "+r.carrier:"Путник · "+r.carrier)+'</small></div>').join("")+'</details>':"";
}
