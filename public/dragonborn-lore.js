import {location,city} from "./world.js";
import {worldCanon} from "./data/world-canon.js";
import {legendReportFor,reportLine} from "./dragonborn-reports.js";
export {worldCanon};
export function dragonbornRumour(npc,place=npc?.place,now){
 if(!npc||!location(place))return null;
 if(Number.isFinite(now)){const report=legendReportFor(npc,place,now);if(report)return reportLine(report);}
 const hold=city(place)?place:location(place).hold;
 if(npc.commander||["jarl","steward","guard"].includes(npc.role))return "Из Хелгена поступили тревожные вести. Личность Драконорождённого пока не подтверждена. Не станем считать каждый рассказ достоверным.";
 if(npc.role==="mage"||npc.role==="scribe")return "Древние предания говорят о Драконорождённых. Но предание и свидетельство — разные вещи. Я пока не знаю, кто является Последним Драконорождённым.";
 if(place==="riverwood"||hold==="falkreath")return "Путники с юга рассказывают о бедствии в Хелгене и о драконе. Кто покинул крепость, я не знаю.";
 if(hold==="whiterun")return "В Вайтране всё чаще говорят о Драконорождённом. Одни верят рассказам путников, другие ждут подтверждения. Я его не встречал.";
 if(npc.role==="inn"||npc.travel||npc.migration)return "За очагом рассказывают о возвращении драконов и загадочном Драконорождённом. Каждый пересказывает историю по-своему.";
 return "До нас дошли вести о Хелгене. Говорят о Драконорождённом, но кто это и где он сейчас, мне неизвестно.";
}
