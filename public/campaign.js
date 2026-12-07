import {MAIN_STORY,backgrounds,promises} from "./prologue.js";
import {storyById} from "./data/story-quests.js";
const record=(h,id)=>h?.storyProgress?.[id];
const done=(h,id)=>record(h,id)?.status==="done";
export const campaignEvidence=Object.freeze([
 {id:"sealed-letter",chapter:"forgotten-letter",title:"Письмо с неизвестной печатью",text:"Послание связывает освобождение героя с поиском исчезнувших записей.",available:h=>!!h?.prologue?.starterIssued||!!record(h,"forgotten-letter")},
 {id:"restored-register",chapter:"forgotten-archives",title:"Восстановленный реестр",text:"Сверенные записи девяти владений подтверждают существование общего архива.",available:h=>done(h,"forgotten-archives")},
 {id:"first-accord",chapter:"forgotten-accord",title:"Соглашение о летописи",text:"Решение о доступе к записям и сохранении личных историй.",available:h=>done(h,"forgotten-accord")},
 {id:"witness-note",chapter:"forgotten-witness",title:"Запись Эдмара",text:"Свидетельство бывшего писаря подтверждает происхождение письма.",available:h=>done(h,"forgotten-witness")},
 {id:"keeper-mark",chapter:"forgotten-sanctum",title:"Заверенная запись хранительницы",text:"Сопоставление древних печатей и летописей объясняет значение знака.",available:h=>done(h,"forgotten-sanctum")},
 {id:"final-charter",chapter:"forgotten-legacy",title:"Хартия хранителей",text:"Итоговое соглашение о будущем общего наследия.",available:h=>done(h,"forgotten-legacy")}
]);
export function campaignState(h){
 const chapters=MAIN_STORY.map(id=>{const q=storyById(id),r=record(h,id);return {id,title:q.title,status:r?.status==="done"?"done":r?.status==="active"?"active":!q.requires||done(h,q.requires)?"available":"locked",route:q.branches.find(b=>b.id===r?.route)?.label||null};});
 const evidence=campaignEvidence.filter(e=>e.available(h)).map(e=>{const r=record(h,e.chapter),q=storyById(e.chapter);return {id:e.id,title:e.title,text:e.text,chapter:e.chapter,interpretation:r?.status==="done"?(q.branches.find(b=>b.id===r.route)?.ending||null):null};});
 const final=record(h,"forgotten-legacy"),first=record(h,"forgotten-accord");
 const title=final?.status==="done"?(final.route==="council"?"Хранитель печати":"Свидетель девяти владений"):null;
 const legacy=first?.status==="done"?(first.route==="public"?"Открытые записи сохранены в общем архиве.":"Семейные записи возвращены общинам."):null;
 const background=backgrounds[h?.prologue?.background]?.name||null,promise=promises[h?.prologue?.promise]||null;
 return {chapters,evidence,completed:chapters.filter(c=>c.status==="done").length,next:chapters.find(c=>c.status==="active"||c.status==="available")||null,title,legacy,background,promise};
}
export function campaignReply(h,npc){
 const s=campaignState(h);
 if(!npc?.storyCharacter)return null;
 if(!done(h,"forgotten-accord"))return "Я занимаюсь записями и перепиской. Возможно, мы ещё встретимся.";
 if(s.title)return s.title+". "+(record(h,"forgotten-legacy")?.route==="council"?"Совет хранителей продолжает вести общий архив.":"Общины продолжают хранить свои летописи.");
 if(npc.id==="dragonbridge-archive-witness")return done(h,"forgotten-witness")?"Теперь тебе известно, почему письмо оказалось у тебя.":"Я помню письмо с неизвестной печатью. Надеюсь, мы сможем разобраться в этой истории.";
 if(npc.id==="winterhold-archive-keeper")return done(h,"forgotten-sanctum")?"Запись о знаке уже сверена. Твоё решение о будущем архива имеет значение.":"Древние памятники могут помочь понять значение печати.";
 return s.legacy||"Я жду известий от хранителей.";
}
