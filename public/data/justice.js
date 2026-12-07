// Fictional municipal rules for this browser RPG; real-time seconds, fictional currency.
export const ARCHIVE_LOAN_MS=300000;
export const holdLaws=Object.freeze(Object.fromEntries([
 ["whiterun","Вайтран",25],["solitude","Хаафингар",30],["markarth","Предел",30],["morthal","Хьялмарк",20],["dawnstar","Белый Берег",20],["winterhold","Винтерхолд",25],["windhelm","Истмарк",30],["riften","Рифт",25],["falkreath","Фолкрит",20]
].map(([id,name,archiveFine])=>[id,Object.freeze({id,name,archiveFine})])));
export const lawFor=id=>Object.hasOwn(holdLaws,id)?holdLaws[id]:null;
export function justiceRecord(h,id){const r=h?.justice?.holds?.[id]||{};return {bounty:Number.isFinite(r.bounty)?Math.max(0,r.bounty):0,offenses:Number.isSafeInteger(r.offenses)?Math.max(0,r.offenses):0,reputation:Number.isFinite(r.reputation)?Math.max(-100,Math.min(100,r.reputation)):0,paid:Number.isFinite(r.paid)?Math.max(0,r.paid):0,served:Number.isSafeInteger(r.served)?Math.max(0,r.served):0};}
export const loanFor=(h,id)=>Object.hasOwn(h?.justice?.loans||{},id)?h.justice.loans[id]:null;
export const reservedLoan=(h,id)=>loanFor(h,id)?1:0;
export const sentenceForFine=fine=>Math.min(180000,Math.max(30000,Math.ceil(fine/10)*10000));
export const jailId=hold=>lawFor(hold)?"justice-jail:"+hold:null;
