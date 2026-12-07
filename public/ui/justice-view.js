import {holdLaws,lawFor,justiceRecord,justiceAuthority,localHold,archiveHold,sentenceForFine} from "../justice.js";
import {city} from "../world.js";
import {loreById} from "../books.js";
import {interiorRoom} from "../interiors.js";
export const durationText=ms=>{const s=Math.max(0,Math.ceil(ms/1000));return Math.floor(s/60)+":"+String(s%60).padStart(2,"0");};
const timer=(until,now)=>'<span data-justice-until="'+until+'">'+durationText(until-now)+'</span>';
export function justiceMarkup(h,now,esc,btn,npc=null){
 const s=h.justice?.sentence,authority=justiceAuthority(h,now,npc),local=localHold(h),room=interiorRoom(h);
 const total=Object.keys(holdLaws).reduce((n,k)=>n+justiceRecord(h,k).bounty,0);
 if(s)return '<section class="justice-panel"><div class="justice-banner"><small>ИГРОВОЙ СРОК</small><h3>'+esc(lawFor(s.hold).name)+'</h3><p>Осталось: '+timer(s.until,now)+'</p><p>После окончания срока будет погашено '+s.fine+' септимов задолженности.</p>'+btn("Завершить срок","justice-release","btn")+'<p class="subtle">Срок считается по серверному времени, даже после выхода из игры.</p></div></section>';
 const records=Object.values(holdLaws).map(l=>{
 const r=justiceRecord(h,l.id),active=l.id===authority,suffix=l.id+":"+(npc||"desk");
 return '<article class="justice-hold '+(l.id===local?"local ":"")+(r.bounty?"due":"")+'"><div class="justice-hold-head"><div><b>'+esc(l.name)+'</b><small>'+esc(city(l.id).name)+'</small></div><strong>'+r.bounty+' <small>септ.</small></strong></div><div class="justice-meta"><span>Репутация <b>'+r.reputation+'</b></span><span>Нарушений <b>'+r.offenses+'</b></span><span>Штраф за просрочку <b>'+l.archiveFine+'</b></span></div>'+(r.bounty&&active?'<div class="dlg-actions">'+(h.gold>=r.bounty?btn("Оплатить штраф","justice-pay:"+suffix,"btn"):"<small>Недостаточно септимов.</small>")+btn("Отбыть срок · "+durationText(sentenceForFine(r.bounty)),"justice-serve:"+suffix)+'</div>':r.bounty?'<small>Обратись к страже или управителю в этом владении.</small>':"")+'</article>';
 }).join("");
 const loans=Object.entries(h.justice?.loans||{}).map(([id,l])=>'<article><b>'+esc(loreById(id)?.title||id)+'</b><small>'+esc(lawFor(l.hold)?.name||"")+' · '+(l.overdue?"Просрочено":timer(l.dueAt,now))+'</small>'+(archiveHold(h,now)===l.hold?btn("Вернуть в архив","justice-return:"+id,"btn"):"")+'</article>').join("");
 const office=authority?'<p>Ты находишься у представителя правосудия.</p>':room?.kind==="court"?btn("Подойти к столу управителя","justice-approach","btn"):local&&!room?btn("Найти дворец ярла","building:"+local+"-court","btn"):"";
 return '<section class="justice-panel"><header class="justice-banner"><small>ЗАКОНЫ ДЕВЯТИ ВЛАДЕНИЙ</small><h3>Общий штраф: '+total+' септимов</h3><p>Штрафы действуют отдельно в каждом владении. Чтение в архиве бесплатно; выданные экземпляры необходимо вернуть в течение 5 минут.</p>'+office+'</header><h3>Архивные книги</h3><div class="justice-loans">'+(loans||'<p class="subtle">Нет книг, выданных на срок.</p>')+'</div><h3>Реестр владений</h3>'+records+'</section>';
}
