import {dungeonById,dungeonRoomById,dungeonProgress,dungeonSummary,canEnterDungeon,runeNames} from "../../public/dungeons.js";
import {objectNear,entryPoint} from "../../public/interiors.js";
import {check,log} from "./core.js";
export function dungeonAction(h,a,now){
 const type=a.type,r=dungeonRoomById(h.interior?.building);
 if(type==="dungeon-enter"){
  const d=dungeonById(a.dungeon);check(d&&canEnterDungeon(h,d.id),"Сначала прибудь ко входу в подземелье.",409);
  h.interior={building:d.floors[0].id,position:entryPoint(),move:null,seated:null};h.position={...d.floors[0].door};log(h,now,"Вход: "+d.name);return h;
 }
 if(!r&&!type.startsWith("dungeon-"))return null;
 if(!r){check(false,"Сначала войди в подземелье.",409);}
 const d=dungeonById(r.dungeon),progress=dungeonProgress(h,r);
 if(!type.startsWith("dungeon-")){
  const allowed=["interior-walk","interior-approach","interior-stop","spell-cast","spell-equip","spell-learn","read-tome","heal-spell","light-spell","equip","unequip","consume","favorite","discard","attribute","perk-unlock","book-open","book-page","book-take"];
  if(type==="interior-exit"){check(r.floor===0,"Вернись на первый уровень.",409);return null;}
  check(allowed.includes(type),"Это действие недоступно в подземелье.",409);return null;
 }
 const object=r.objects.find(o=>o.id===a.object);
 check(object&&objectNear(h,object,now),"Подойди к предмету.",409);
 const save=()=>{h.dungeonProgress||={};h.dungeonProgress[r.id]=progress;};
 if(type==="dungeon-clue"){check(object.action===type,"Надпись не найдена.",409);progress.read=true;save();return h;}
 if(type==="dungeon-inspect"){check(object.action===type,"Предмет недоступен.",409);return h;}
 if(type==="dungeon-rune"){
  check(object.action.startsWith("dungeon-rune:"),"Выбери руну.",409);
  check(progress.read,"Сначала прочитай каменную надпись.",409);
  check(!progress.solved,"Печать уже открыта.",409);
  const rune=object.action.split(":")[1];
  progress.step=r.runes[progress.step]===rune?progress.step+1:0;
  if(progress.step===r.runes.length){progress.solved=true;h.xp+=4;log(h,now,"Разгадана печать: "+r.name);}
  save();return h;
 }
 if(type==="dungeon-up"||type==="dungeon-down"){
  check(object.action===type,"Переход недоступен.",409);
  const down=type==="dungeon-down",next=d.floors[r.floor+(down?1:-1)];
  check(next&&(!down||progress.solved),"Сначала открой печать.",409);
  h.interior={building:next.id,position:down?entryPoint():{x:50,y:20},move:null,seated:null};
  log(h,now,"Уровень: "+next.name);return h;
 }
 if(type==="dungeon-chest"){
  check(object.action===type,"Сундук недоступен.",409);
  check(progress.solved,"Сначала открой печать.",409);check(!progress.claimed,"Сокровища уже получены.",409);
  progress.claimed=true;save();h.gold+=r.reward.gold;h.xp+=r.reward.xp;
  for(const [id,n] of Object.entries(r.reward.items))h.inventory[id]=(h.inventory[id]||0)+n;
  if(r.floor===0){const note=d.theme==="cave"?"noteCave":"noteRuin";h.inventory[note]=(h.inventory[note]||0)+1;}
  log(h,now,"Найдено сокровище: "+r.name);
  if(dungeonSummary(h,d).complete){h.completedDungeons||=[];if(!h.completedDungeons.includes(d.id)){h.completedDungeons.push(d.id);h.xp+=15;log(h,now,"Подземелье исследовано: "+d.name);}}
  return h;
 }
 check(false,"Неизвестное действие подземелья.",409);
}
