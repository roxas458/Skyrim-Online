import {lawFor,justiceRecord,loanFor,ARCHIVE_LOAN_MS,sentenceForFine,jailId} from "../../public/data/justice.js";
import {archiveHold,justiceAuthority,localHold} from "../../public/justice.js";
import {city,pointOf} from "../../public/world.js";
import {entryPoint} from "../../public/interiors.js";
import {check,log} from "./core.js";
function ledger(h){h.justice||={};h.justice.holds||={};h.justice.loans||={};return h.justice;}
function write(h,hold,r){ledger(h).holds[hold]=r;}
export function registerArchiveLoan(h,id,hold,now){
 check(lawFor(hold)&&!loanFor(h,id),"Архивная книга уже выдана.",409);
 ledger(h).loans[id]={hold,dueAt:now+ARCHIVE_LOAN_MS,overdue:false};
}
export function settleJustice(h,now){
 let changed=false;
 for(const [id,l] of Object.entries(h?.justice?.loans||{})){
  const law=lawFor(l.hold);
  if(!law||l.overdue||!Number.isFinite(l.dueAt)||now<l.dueAt)continue;
  const r=justiceRecord(h,l.hold);r.bounty+=law.archiveFine;r.offenses++;r.reputation=Math.max(-100,r.reputation-5);
  l.overdue=true;write(h,l.hold,r);log(h,now,"Просрочка архивной книги · "+law.name+" · штраф "+law.archiveFine);changed=true;
 }
 return changed;
}
export function justiceAction(h,a,now){
 const s=h.justice?.sentence,t=a.type;
 if(s){
  if(t==="justice-release"){
   check(now>=s.until,"Игровой срок ещё не истёк.",409);
   const r=justiceRecord(h,s.hold);r.bounty=Math.max(0,r.bounty-s.fine);r.served++;write(h,s.hold,r);
   h.justice.sentence=null;h.interior=null;h.position=pointOf(city(s.hold));h.place=s.hold;h.journey=null;log(h,now,"Срок завершён · "+lawFor(s.hold).name);return h;
  }
  check(["interior-walk","interior-approach","interior-stop","interior-use","book-open","book-page"].includes(t),"Сначала заверши игровой срок.",409);
  return null;
 }
 if(t==="justice-return"){
  const l=typeof a.item==="string"&&loanFor(h,a.item);
  check(l&&archiveHold(h,now)===l.hold&&h.inventory?.[a.item]>0,"Верни книгу в выдавший её архив.",409);
  h.inventory[a.item]--;delete ledger(h).loans[a.item];
  if(!l.overdue){const r=justiceRecord(h,l.hold);r.reputation=Math.min(100,r.reputation+2);write(h,l.hold,r);}
  log(h,now,"Книга возвращена в архив.");return h;
 }
 if(t==="justice-pay"||t==="justice-serve"){
  const hold=justiceAuthority(h,now,typeof a.npc==="string"?a.npc:null);
  check(hold&&hold===a.hold,"Обратись к страже или управителю этого владения.",409);
  const r=justiceRecord(h,hold);check(r.bounty>0,"Нет задолженности.",409);
  if(t==="justice-pay"){
   check(h.gold>=r.bounty,"Недостаточно септимов.",409);
   h.gold-=r.bounty;r.paid+=r.bounty;r.bounty=0;write(h,hold,r);log(h,now,"Штраф оплачен · "+lawFor(hold).name);return h;
  }
  ledger(h).sentence={hold,fine:r.bounty,until:now+sentenceForFine(r.bounty)};
  h.interior={building:jailId(hold),position:entryPoint(),move:null,seated:null};h.position=pointOf(city(hold));h.place=hold;h.journey=null;log(h,now,"Начат игровой срок · "+lawFor(hold).name);return h;
 }
 if(t.startsWith("justice-"))check(false,"Неизвестное действие правосудия.",409);
 const local=localHold(h);
 if(local&&["thane","house-buy","merchant-invest"].includes(t))check(!justiceRecord(h,local).bounty,"Сначала урегулируй задолженность во владении.",409);
 return null;
}
