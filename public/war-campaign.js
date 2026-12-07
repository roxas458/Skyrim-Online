// Personal chapters on the existing shared world state; no NPC ID changes.
import {city,currentLocation} from "./world.js";
import {warSide,holdControl,warTotals,applyWarInfluence} from "./civil-war.js";
import {courts} from "./lore.js";
const chapter=(id,hold,title,rank,kind="hold")=>Object.freeze({id,hold,title,rank,kind});
const routes={
 legion:Object.freeze([chapter("oath","solitude","Присяга легиону","Рядовой","oath"),chapter("whiterun","whiterun","Судьба Вайтрана","Квестор"),chapter("pale","dawnstar","Белый Берег","Префект"),chapter("rift","riften","Рифт","Трибун"),chapter("winterhold","winterhold","Винтерхолд","Легат"),chapter("finale","windhelm","Судьба Виндхельма","Герой Скайрима","finale")]),
 stormcloaks:Object.freeze([chapter("oath","windhelm","Присяга Братьям Бури","Воин","oath"),chapter("whiterun","whiterun","Судьба Вайтрана","Ледяные вены"),chapter("falkreath","falkreath","Фолкрит","Костолом"),chapter("reach","markarth","Предел","Снежный молот"),chapter("hjaalmarch","morthal","Хьялмарк","Грозовой клинок"),chapter("finale","solitude","Судьба Солитьюда","Герой Скайрима","finale")])
};
export const warChapters=side=>routes[side]||[];
export function campaignRecord(hero){
 const side=warSide(hero),raw=hero?.warCampaign,chapters=warChapters(side);
 const completed=raw?.side===side&&Number.isSafeInteger(raw.completed)?Math.max(0,Math.min(chapters.length,raw.completed)):0;
 return {side,completed,rank:completed?chapters[completed-1].rank:"Новобранец",next:chapters[completed]||null,finished:chapters.length>0&&completed===chapters.length};
}
export function campaignReason(hero,state,id){
 if(!hero)return "Войди в игру.";
 const r=campaignRecord(hero),c=r.next;
 if(r.side==="neutral")return "Сначала вступи в одну из сторон в её штаб-квартире.";
 if(!c||id!==c.id)return "Эта глава уже завершена или ещё не открыта.";
 if(state.phase!=="campaign")return "Общая кампания завершена. Доступны поручения восстановления.";
 if(hero.journey||hero.interior||hero.combat?.status==="active"||hero.justice?.sentence||currentLocation(hero)?.id!==c.hold)return "Прибудь в "+city(c.hold).name+" и выйди на улицу.";
 if(c.kind==="finale"&&warTotals(state)[r.side]<7)return "Для финала стороне нужно контролировать минимум семь владений.";
 return null;
}
export function completeCampaignChapter(hero,state,id){
 const reason=campaignReason(hero,state,id);if(reason)throw Error(reason);
 const r=campaignRecord(hero),c=r.next,side=r.side;
 state.campaignMode="chapters";
 if(c.kind==="hold")applyWarInfluence(state,c.hold,side,{points:200,stability:-8});
 if(c.kind==="finale"){
  for(const hold of Object.keys(state.holds))if(holdControl(state.holds[hold].score)!==side)applyWarInfluence(state,hold,side,{points:200,stability:-5});
  state.phase="reconstruction";state.winner=side;state.streak={side,days:0};
  state.history=[...state.history,{day:state.day,type:"victory",side}].slice(-30);
 }
 hero.warCampaign={side,completed:r.completed+1};hero.gold+=(c.kind==="finale"?100:25);hero.xp+=(c.kind==="finale"?50:15);
 return c;
}
const alternatives={
 whiterun:{stormcloaks:"Вигнар Серая Грива"},markarth:{stormcloaks:"Тонгвор Серебряная Кровь"},
 morthal:{stormcloaks:"Сорли Строительница"},falkreath:{stormcloaks:"Денгейр Стунский"},
 dawnstar:{legion:"Брина Мерилис"},winterhold:{legion:"Кралдар"},riften:{legion:"Мавен Чёрный Вереск"},
 windhelm:{legion:"Брунвульф Зимний Простор"}
};
export function actingCourt(state,hold){
 const base=courts[hold];if(!base)return null;
 const h=state?.holds?.[hold],control=h?holdControl(h.score):"neutral",jarl=alternatives[hold]?.[control];
 if(!jarl)return {...base,changed:false};
 return {...base,jarl,changed:true,formerJarl:base.jarl,steward:null,housecarl:null,thanes:[],line:"Управление владением изменилось. Двор продолжает принимать обращения жителей."};
}
