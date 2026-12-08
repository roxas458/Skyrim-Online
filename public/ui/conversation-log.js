import {location} from "../world.js";
import {journalDate} from "../quest-journal.js";
export function conversationLog(entries,esc,btn){
 return '<p class="subtle">Последние услышанные реплики этой игровой сессии. Реплики самостоятельных разговоров отмечены номером хода. Записи не дают наград и не изменяют отношения.</p><div class="overheard-log">'+(entries.length?[...entries].reverse().map(l=>'<article><small>'+esc(location(l.place)?.name||(l.topic==="wilderness-camp"?"Привал вне поселения":"Дорога"))+' · '+esc(journalDate(l.time))+'</small><b>'+esc(l.name)+'</b><p>'+esc(l.text)+'</p>'+btn("Сведения о жителе","npc-map:"+l.npc)+'</article>').join(""):"<p>Пройдись рядом с жителями, чтобы услышать их разговоры.</p>")+'</div>'+btn("Закрыть","close");
}
