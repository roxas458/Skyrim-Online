import {distance} from "./world.js";
import {roles,memoryFor} from "./npcs.js";
import {householdFor,friendFor} from "./households.js";
import {eventAt} from "./world-events.js";
import {regionalClimate} from "./regional-weather.js";
const hash=s=>[...s].reduce((n,c)=>(Math.imul(n,31)+c.charCodeAt(0))>>>0,0);
const common=["Добрый день, путник. Дороги нынче неспокойные от переменчивой погоды.","Хорошо снова увидеть знакомые места.","Сколько историй можно услышать на одной рыночной площади.","Скоро пора возвращаться домой. День пролетел незаметно."];
const work={
 smith:"В мастерской ещё немало работы. Нужны хорошие материалы.",baker:"С утра пахнет свежим хлебом. У рынка сегодня людно.",fisher:"Сегодня весь улов отправился на рынок.",herbalist:"В окрестностях есть немало полезных растений.",scribe:"Путевые записи иной раз рассказывают больше слухов.",tailor:"Плащи сегодня расходятся быстро.",guard:"Следи за дорогой, путник. Хорошего тебе пути.",merchant:"Погляди на товары, когда будешь у рынка.",inn:"У нас найдётся место у тёплого очага.",farmer:"Какой будет урожай, решит погода.",miner:"С утра в шахте. Теперь хочется немного отдохнуть.",courier:"Ещё несколько писем, и мой обход закончен."
};
export function ambientExchange(entries,hero,now,excluded=new Set()){
 const candidates=entries.filter(e=>!excluded.has(e.npc.id));
 if(!candidates.length)return [];
 const first=candidates[0],n=first.npc,place=first.motion.place,slot=Math.floor(now/15000),roll=hash(n.id+":"+slot),event=eventAt(place,now);
 const second=candidates.slice(1).find(e=>distance(first.motion.position,e.motion.position)<=.28);
 const line=(e,text)=>({npc:e.npc.id,name:e.npc.name,text});
 if(second&&(roll%3!==0||first.motion.social||second.motion.social)){
  const b=second.npc,family=householdFor(n.id),related=family&&family===householdFor(b.id),friends=friendFor(n.id)?.id===b.id;
  const lines=related?["Увидимся вечером дома?","Конечно. Захвачу что-нибудь с рынка."]:friends?["Давно мы не встречались после работы.","Давай поговорим вечером, когда закончим дела."]:event?["Ты уже слышал новости с площади?",event.type==="shortage"?"Да, надеюсь, что следующие поставки помогут жителям.":"Да. Загляну туда, когда освобожусь."]:["Как проходит твой день?","Немало дел, но к вечеру найдётся время отдохнуть."];
  return [line(first,lines[0]),line(second,lines[1])];
 }
 const trust=memoryFor(hero,n.id).trust,weather=regionalClimate(now,place);
 let text=event&&roll%3===0?event.news:trust>=5&&roll%3===1?"Рад снова встретить тебя, друг.":weather.temperature<0&&roll%4===0?"Зябко сегодня. Хорошо бы согреться у очага.":roll%2===0&&work[n.role]?work[n.role]:common[roll%common.length];
 return [line(first,text)];
}
