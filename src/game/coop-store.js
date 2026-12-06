import {advanceHeroClock} from "./hero-clock.js";
import {recordOnline} from "./statistics.js";
import {check} from "./core.js";
import {arrive,publicHero} from "../game.js";
import {settleInterior} from "./interiors.js";
import {goods,currentLocation,location,city} from "../../public/world.js";
import {vitalsAt} from "../../public/character.js";
import {availableCount} from "../../public/settlements.js";
import {dungeonById,dungeonProgress} from "../../public/dungeons.js";
import {PARTY_LIMIT,FRIEND_LIMIT,INVITE_MS,TRADE_MS,partyPhrases,privateRoom,canExchange,READY_MS,expeditionReward,expeditionRewardKey,expeditionMemberComplete} from "../../public/coop.js";
const q=(db,sql,...args)=>db.prepare(sql).bind(...args);
const findParty=(s,id)=>s.parties.find(p=>p.members.includes(id));
const friendIds=(s,id)=>s.friends.filter(a=>a.includes(id)).map(a=>a[0]===id?a[1]:a[0]);
const hasFriend=(s,a,b)=>friendIds(s,a).includes(b);
const online=(r,now)=>!!r&&r.seen>now-45000;
const uid=()=>crypto.randomUUID();
const rowById=(db,id)=>q(db,"SELECT id,state,version,seen FROM users WHERE id=?",id).first();
const load=async db=>{const r=await q(db,"SELECT revision,state FROM coop_world WHERE id=1").first();check(r,"Не применена миграция мультиплеера.",503);return {revision:r.revision,state:JSON.parse(r.state)};};
const prune=(s,now)=>{for(const p of s.parties){if(p.readyCheck?.until<=now)p.readyCheck=null;}s.invites=s.invites.filter(i=>i.until>now);s.trades=s.trades.filter(i=>i.until>now);s.inviteCooldown=Object.fromEntries(Object.entries(s.inviteCooldown||{}).filter(([,until])=>until>now));};
function hero(r,now){const h=JSON.parse(r.state);advanceHeroClock(h,now);return h;}
function person(r,now){const h=hero(r,now);return {id:r.id,name:h.name,online:online(r,now)};}
function member(r,now){const h=hero(r,now),p=person(r,now),visible=p.online&&!privateRoom(h),v=vitalsAt(h,now);return {...p,place:visible?currentLocation(h)?.name||"В пути":null,dungeon:visible?publicHero(h,now).dungeon:null,health:visible?Math.round(v.health/v.maxHealth*100):null,magicka:visible?Math.round(v.magicka/v.maxMagicka*100):null,stamina:visible?Math.round(v.stamina/v.maxStamina*100):null};}
export async function coopSnapshot(db,row,now,visitors=[]){
 if(!row)return null;
 const {revision,state:s}=await load(db);prune(s,now);
 const me=row.id,p=findParty(s,me),friends=friendIds(s,me),invites=s.invites.filter(i=>i.from===me||i.to===me),trades=s.trades.filter(i=>i.from===me||i.to===me);
 const ids=[...new Set([...friends,...(p?.members||[]),...invites.flatMap(i=>[i.from,i.to]),...trades.flatMap(i=>[i.from,i.to])])];
 const rows=ids.length?(await q(db,"SELECT id,state,version,seen FROM users WHERE id IN ("+ids.map(()=>"?").join(",")+")",...ids).all()).results:[];
 const names=Object.fromEntries(rows.map(r=>[r.id,person(r,now)]));
 const roster=p?{id:p.id,leader:p.leader,members:p.members.map(id=>rows.find(r=>r.id===id)).filter(Boolean).map(r=>member(r,now)),chat:p.chat.filter(m=>m.time>=(p.joined[me]||0)).slice(-20),quest:p.quest||null,readyCheck:p.readyCheck||null,rally:p.rally||null}:null;
 return {me,revision,party:roster,friends:friends.map(id=>names[id]).filter(Boolean),invites:invites.map(i=>({...i,fromName:names[i.from]?.name,toName:names[i.to]?.name})),trades:trades.map(i=>({...i,fromName:names[i.from]?.name,toName:names[i.to]?.name})),directory:visitors.filter(v=>v.playerId!==me&&Number.isSafeInteger(v.playerId)).map(v=>({id:v.playerId,name:v.name,level:v.level}))};
}
const assertItem=id=>check(typeof id==="string"&&goods.some(g=>g.id===id),"Предмет не найден.",409);
const qty=n=>{check(Number.isSafeInteger(n)&&n>=1&&n<=20,"Количество от 1 до 20.",409);return n;};
function leave(s,p,me){
 p.members=p.members.filter(id=>id!==me);delete p.joined[me];p.quest=null;p.readyCheck=null;
 s.invites=s.invites.filter(i=>!(i.kind==="party"&&i.party===p.id));
 if(!p.members.length)s.parties=s.parties.filter(x=>x!==p);else if(p.leader===me)p.leader=p.members[0];
}
function moveItem(a,b,id,n){check(availableCount(a,id)>=n,"Предметы недоступны для обмена.",409);a.inventory[id]-=n;b.inventory[id]=(b.inventory[id]||0)+n;}
// Shared state CAS and all participant versions are tested before any write. SQLite/D1 batch is atomic.
async function save(db,rev,s,updates,guards,actor,now){
 const versions=[...new Map([...updates.map(x=>x.row),...guards].map(r=>[r.id,r])).values()];
 const condition=versions.map(()=> " AND EXISTS (SELECT 1 FROM users WHERE id=? AND version=?)").join("");
 const args=versions.flatMap(r=>[r.id,r.version]);
 const first=q(db,"UPDATE coop_world SET state=?,revision=revision+1 WHERE id=1 AND revision=?"+condition,JSON.stringify(s),rev,...args);
 if(!updates.length){const r=await first.run();check(Number(r.meta.changes)===1,"Состояние группы изменилось. Повтори действие.",409);return;}
 const cases=updates.map(()=> "WHEN ? THEN ?").join(" "),ids=updates.map(()=>"?").join(",");
 for(const x of updates)if(x.row.id===actor)recordOnline(x.hero,x.row.seen,now);
 const second=q(db,"UPDATE users SET state=CASE id "+cases+" ELSE state END,version=version+1,seen=CASE WHEN id=? THEN ? ELSE seen END WHERE id IN ("+ids+") AND changes()=1",...updates.flatMap(x=>[x.row.id,JSON.stringify(x.hero)]),actor,now,...updates.map(x=>x.row.id));
 const results=await db.batch([first,second]);check(Number(results[0].meta.changes)===1&&Number(results[1].meta.changes)===updates.length,"Состояние игроков изменилось. Повтори действие.",409);
}
export async function coopAction(db,row,a,now){
 const {revision,state:s}=await load(db);prune(s,now);
 const me=row.id,h=hero(row,now),p=findParty(s,me),updates=[],guards=[];
 const target=async(id,needOnline=true)=>{check(Number.isSafeInteger(id)&&id>0&&id!==me,"Выбери другого игрока.",409);const r=await rowById(db,id);check(r&&(!needOnline||online(r,now)),"Игрок недоступен.",409);return r;};
 const leader=()=>check(p&&p.leader===me,"Действие доступно лидеру группы.",409);
 const pending=(list,id)=>{check(typeof id==="string","Запрос не найден.",409);const i=list.find(x=>x.id===id&&(x.from===me||x.to===me));check(i,"Запрос не найден или истёк.",409);return i;};
 switch(a.type){
 case "party-create":
  check(!p&&s.parties.length<512,"Уже в группе или достигнут предел мира.",409);
  s.parties.push({id:uid(),leader:me,members:[me],joined:{[me]:now},chat:[],quest:null,readyCheck:null,rally:null});break;
 case "friend-invite":
 case "party-invite":{
  const r=await target(a.target),peer=hero(r,now),kind=a.type==="friend-invite"?"friend":"party";
  check(!privateRoom(peer),"Игрок недоступен.",409);
  check(!s.inviteCooldown[me+":"+kind+":"+r.id],"Подожди несколько секунд перед новым приглашением.",429);
  check(s.invites.filter(i=>i.from===me||i.to===me).length<20&&s.invites.filter(i=>i.to===r.id).length<20,"Слишком много приглашений.",429);
  check(!s.invites.some(i=>i.kind===kind&&((i.from===me&&i.to===r.id)||(i.from===r.id&&i.to===me))),"Приглашение уже существует.",409);
  if(kind==="friend")check(!hasFriend(s,me,r.id)&&friendIds(s,me).length<FRIEND_LIMIT&&friendIds(s,r.id).length<FRIEND_LIMIT,"Список друзей заполнен или дружба уже подтверждена.",409);
  else{leader();check(p.members.length<PARTY_LIMIT&&!findParty(s,r.id),"Группа заполнена или игрок уже в группе.",409);}
  s.inviteCooldown[me+":"+kind+":"+r.id]=now+10000;s.invites.push({id:uid(),kind,from:me,to:r.id,party:kind==="party"?p.id:null,until:now+INVITE_MS});break;
 }
 case "invite-accept":
 case "invite-decline":{
  const i=pending(s.invites,a.id);
  if(a.type==="invite-accept"){
   check(i.to===me,"Приглашение адресовано другому игроку.",409);
   await target(i.from,false);
   if(i.kind==="friend"){check(!hasFriend(s,me,i.from)&&friendIds(s,me).length<FRIEND_LIMIT&&friendIds(s,i.from).length<FRIEND_LIMIT,"Дружба уже подтверждена или список заполнен.",409);s.friends.push([me,i.from]);}
   else{const group=s.parties.find(g=>g.id===i.party);check(!p&&group&&group.leader===i.from&&group.members.length<PARTY_LIMIT,"Приглашение больше не действует.",409);group.members.push(me);group.joined[me]=now;group.quest=null;group.readyCheck=null;}
  }
  s.invites=s.invites.filter(x=>x!==i);break;
 }
 case "friend-remove":
  await target(a.target,false);check(hasFriend(s,me,a.target),"Игрок не в списке друзей.",409);s.friends=s.friends.filter(pair=>!(pair.includes(me)&&pair.includes(a.target)));break;
 case "party-leave":check(p,"Нет группы.",409);leave(s,p,me);break;
 case "party-kick":leader();check(a.target!==me&&p.members.includes(a.target),"Участник не найден.",409);leave(s,p,a.target);break;
 case "party-lead":{
  leader();check(p.members.includes(a.target)&&a.target!==me,"Участник не найден.",409);await target(a.target);
  p.leader=a.target;p.readyCheck=null;s.invites=s.invites.filter(i=>!(i.kind==="party"&&i.party===p.id));break;
 }
 case "ready-start":leader();check(p.members.length>=2&&!p.readyCheck,"Нужна группа и завершённая предыдущая проверка.",409);p.readyCheck={id:uid(),until:now+READY_MS,answers:{[me]:true}};break;
 case "ready-answer":check(p?.readyCheck&&a.id===p.readyCheck.id&&typeof a.ready==="boolean","Проверка готовности истекла или изменена.",409);p.readyCheck.answers[me]=a.ready;break;
 case "ready-cancel":leader();p.readyCheck=null;break;
 case "rally-set":{
  leader();const place=typeof a.place==="string"&&city(a.place);check(place,"Выбери столицу владения.",409);p.rally={place:place.id,by:me,time:now};break;
 }
 case "rally-clear":leader();p.rally=null;break;
 case "party-chat":
  check(p&&Number.isSafeInteger(a.phrase)&&partyPhrases[a.phrase],"Выбери групповую реплику.",409);
  check(!p.chat.some(m=>m.from===me&&m.time>now-2000),"Подожди две секунды.",429);
  p.chat=[...p.chat,{from:me,name:h.name,phrase:a.phrase,time:now}].slice(-30);break;
 case "trade-offer":{
  const r=await target(a.target),peer=hero(r,now);
  assertItem(a.give);assertItem(a.want);const give=qty(a.giveQty),want=qty(a.wantQty);
  check(a.give!==a.want&&canExchange(h,peer,now),"Обмен возможен рядом с другим игроком.",409);
  check(availableCount(h,a.give)>=give,"Не хватает доступных предметов.",409);
  check(s.trades.filter(i=>i.from===me||i.to===me).length<8&&s.trades.filter(i=>i.from===r.id||i.to===r.id).length<8&&!s.trades.some(i=>i.from===me&&i.to===r.id),"Слишком много предложений.",429);
  guards.push(row,r);s.trades.push({id:uid(),from:me,to:r.id,give:a.give,giveQty:give,want:a.want,wantQty:want,until:now+TRADE_MS});break;
 }
 case "trade-cancel":
 case "trade-accept":{
  const i=pending(s.trades,a.id);
  if(a.type==="trade-accept"){
   check(i.to===me,"Предложение адресовано другому игроку.",409);
   const r=await target(i.from),peer=hero(r,now);check(canExchange(h,peer,now),"Игроки должны находиться рядом.",409);
   check(availableCount(peer,i.give)>=i.giveQty&&availableCount(h,i.want)>=i.wantQty,"У одного игрока не хватает предметов.",409);
   moveItem(peer,h,i.give,i.giveQty);moveItem(h,peer,i.want,i.wantQty);
   updates.push({row,hero:h},{row:r,hero:peer});
  }
  s.trades=s.trades.filter(x=>x!==i);break;
 }
 case "quest-start":{
  leader();const d=dungeonById(a.dungeon);check(d&&p.members.length>=2&&!p.quest,"Нужна группа из двух игроков и свободное поручение.",409);
  check(a.mode===undefined||a.mode==="first"||a.mode==="expedition","Неизвестный режим исследования.",409);
  p.quest={id:uid(),dungeon:d.id,marked:[],claimed:[],...(a.mode==="expedition"?{mode:"expedition",floors:Object.fromEntries(d.floors.map(r=>[r.id,[]]))}:{})};break;
 }
 case "quest-cancel":leader();check(p.quest,"Нет поручения.",409);p.quest=null;break;
 case "quest-mark":{
  check(p?.quest,"Нет группового поручения.",409);const quest=p.quest,d=dungeonById(quest.dungeon),full=quest.mode==="expedition",room=full?d.floors.find(r=>r.id===h.interior?.building):d.floors[0];
  check(room,"Нужно находиться на уровне выбранного подземелья.",409);
  const marked=full?quest.floors[room.id]:quest.marked;
  check(h.interior?.building===room.id&&dungeonProgress(h,room).solved&&!marked.includes(me),"Разгадай печать этого уровня и сделай отметку там.",409);
  const peers=await Promise.all(p.members.filter(id=>id!==me).map(id=>rowById(db,id)));
  const witness=peers.find(r=>online(r,now)&&hero(r,now).interior?.building===room.id);
  check(witness,"Нужен хотя бы один участник группы на этом уровне.",409);
  guards.push(row,witness);marked.push(me);if(full&&d.floors.every(r=>quest.floors[r.id].includes(me)))quest.marked.push(me);break;
 }
 case "quest-claim":{
  const quest=p?.quest,d=quest&&dungeonById(quest.dungeon),full=quest?.mode==="expedition";
  check(quest&&d&&(full?expeditionMemberComplete(quest,d.floors,me):quest.marked.length>=2&&quest.marked.includes(me))&&!quest.claimed.includes(me),"Награда пока недоступна.",409);
  check(!h.justice?.sentence&&!h.combat?.status?.includes("active"),"Заверши текущую активность.",409);
  const rewardKey=full?expeditionRewardKey(d.id):d.id,reward=full?expeditionReward:{gold:15,xp:8};
  h.coopRewards||=[];check(!h.coopRewards.includes(rewardKey),"Награда этого режима уже получена.",409);
  h.coopRewards.push(rewardKey);h.gold+=reward.gold;h.xp+=reward.xp;quest.claimed.push(me);updates.push({row,hero:h});break;
 }
 default:check(false,"Неизвестное действие группы.",409);
 }
 await save(db,revision,s,updates,guards,me,now);
 return {ok:true};
}
