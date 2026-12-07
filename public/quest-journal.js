import {city,cities,location,nearbyLocation,worldPosition,level,races,goods,cityContract,reward} from "./world.js";
import {campaignState} from "./campaign.js";
import {localProfile,localRecordText} from "./location-development.js";
import {followers,followerRecord,followerQuestTarget} from "./followers.js";
import {counselRecords,counselLabels} from "./dialogue-context.js";
import {storyQuests,storyRecord,storyStage,storyObjective,storyReady,storyEnding,storyReward} from "./story-quests.js";
import {guilds,guildRecord} from "./data/guilds.js";
import {chapterProgress,chapterTarget} from "./guilds.js";
import {npcById,npcTask,npcs} from "./npcs.js";
import {npcMotion} from "./npc-movement.js";
import {availableCount} from "./settlements.js";
import {eventTypes,eventById} from "./world-events.js";
import {calendarAt} from "./world-calendar.js";
import {statisticsFor,traveledDistance} from "./player-statistics.js";
import {vitalsAt} from "./character.js";
import {guardianNames} from "./locations.js";
export const journalTabs=[["quests","Задания"],["stats","Статистика"],["system","Система"]];
export const questCategories=[["all","Все"],["main","Основные"],["story","Сюжеты"],["guild","Гильдии"],["city","Городские"],["people","Жители"],["event","События"],["misc","Разное"]];
export const statCategories=[["general","Общие"],["quests","Задания"],["travel","Исследование"],["economy","Торговля и ремесло"]];
const itemName=id=>goods.find(g=>g.id===id)?.name||id;
const objective=(text,done=false)=>({text,done});
export function journalDate(now){const d=calendarAt(now),min=Math.floor(((now%60000)+60000)%60000/1000);return d.weekday+", "+String(d.hour).padStart(2,"0")+":"+String(min).padStart(2,"0")+", "+d.date;}
export function questEntries(h,now){
 if(!h)return [];
 const entries=[],here=nearbyLocation(worldPosition(h,now))?.id,done=new Set(h.completed||[]);
 for(const id of new Set([h.quest,...done].filter(Boolean))){
  const c=city(id);if(!c)continue;const finished=done.has(id),dest=city(c.to);
  entries.push({id:"main:"+id,category:"main",title:c.quest,status:finished?"done":"active",description:c.npc+" из города "+c.name+" поручил мне доставить предмет «"+c.cargo+"» жителю "+dest.name+". "+c.line,objectives:[objective("Получить поручение в городе "+c.name,true),objective("Добраться до города "+dest.name,finished||here===dest.id&&!h.journey),objective("Передать предмет «"+c.cargo+"» адресату: "+dest.npc,finished)],reward:(25+reward(h.race,"gold"))+" септ. · "+(25+reward(h.race,"xp"))+" опыта",target:finished?null:"locate:"+dest.id});
 }
 for(const [id,m] of Object.entries(h.localContracts||{})){
  const c=city(id),q=cityContract(id);if(!c||!q||!m.total)continue;
  entries.push({id:"contract:"+id,category:"city",title:"Контракты · "+c.name,status:"done",description:"Я помог местным хозяйствам владения "+c.hold+". Всего выполнено контрактов: "+m.total+". Такие просьбы обновляются по городскому расписанию.",objectives:[objective("Передать ресурсы: "+q.good.name+" × "+q.quantity,true)],reward:q.gold+" септ. · "+q.xp+" опыта за контракт",target:"locate:"+id});
 }
 for(const [id,m] of Object.entries(h.npcMemory||{})){
  const n=npcById(id),q=n&&npcTask(n);
  if(q&&["active","done"].includes(m.task)){
   const finished=m.task==="done",count=availableCount(h,q.item),motion=npcMotion(n,now);
   entries.push({id:"npc:"+id,category:"people",title:q.title,status:finished?"done":"active",description:n.name+" попросил помочь с поставкой припасов. Родное поселение: "+location(n.place).name+". Текущее местонахождение: "+(motion.place?location(motion.place).name:"в дороге")+".",objectives:[objective("Собрать "+q.name+" × "+q.quantity+(finished?"":" ("+Math.min(count,q.quantity)+"/"+q.quantity+")"),finished||count>=q.quantity),objective("Передать припасы жителю "+n.name,finished)],reward:q.gold+" септ. · "+q.xp+" опыта · +5 доверия",target:finished?null:"npc-locate:"+id,details:finished?null:"npc-map:"+id});
  }
  const clue=location(m.dialogue?.clue);
  if(n&&clue)entries.push({id:"clue:"+id,category:"misc",title:"Наводка · "+clue.name,status:(h.discovered||[]).includes(clue.id)?"done":"active",description:n.name+" рассказал мне об этом месте. Стоит отправиться туда и осмотреть окрестности.",objectives:[objective("Найти "+clue.name,(h.discovered||[]).includes(clue.id))],target:"locate:"+clue.id});
 }
 for(const q of storyQuests){const r=storyRecord(h,q);if(!r)continue;const s=storyStage(q,r),finished=r.status==="done";entries.push({id:"story:"+q.id,category:q.main?"main":"story",title:q.title,status:r.status,description:storyEnding(q,r)||q.description,objectives:[...r.history.map(x=>objective(x.title,true)),...(s?[objective(storyObjective(h,s),storyReady(h,s)),objective("Поговорить: "+npcById(s.npc).name,false)]:[])],reward:storyReward(q,r),target:s?(!storyReady(h,s)&&["record","survey","gather","dungeon"].includes(s.kind)?"locate:"+s.target:"npc-locate:"+s.npc):null,details:"story-info:"+q.id});}
 const campaign=campaignState(h);if(campaign.completed||campaign.chapters.some(c=>c.status==="active")){const next=campaign.next,q=next&&storyQuests.find(q=>q.id===next.id);entries.push({id:"main:campaign",category:"main",title:"Эхо забытых · летопись",status:campaign.title?"done":"note",description:(campaign.title||"Главы завершены: "+campaign.completed+" / "+campaign.chapters.length)+". Свидетельства: "+campaign.evidence.length+".",objectives:campaign.chapters.filter(c=>c.status!=="locked").map(c=>objective(c.title,c.status==="done")),target:q&&next.status==="available"?"npc-locate:"+q.first.npc:null,details:"main-campaign"});}
 for(const g of guilds){const r=guildRecord(h,g.id);if(!r)continue;const c=g.chapters[r.completed];entries.push({id:"guild:"+g.id,category:"guild",title:g.story+" · "+g.name,status:r.completed===g.chapters.length?"done":r.active?"active":"note",description:c?.description||g.chapters.at(-1).ending,objectives:[...g.chapters.slice(0,r.completed).map(c=>objective(c.title,true)),...(c?[objective(c.title+(r.active?" · "+(chapterTarget(c)||c.target)+" "+chapterProgress(h,g,c)+"/"+c.count:" · ещё не принято"),r.active&&chapterProgress(h,g,c)>=c.count)]:[])],details:"guild-info:"+g.id,target:"locate:"+g.city});}
 const events=new Map([...(h.eventArchive||[]),...Object.values(h.eventTasks||{})].map(t=>[t.id,t]));
 for(const t of events.values()){
  const p=location(t.place);if(!p)continue;
  const def=eventTypes[t.id.split("~").at(-1)],status=t.status==="done"?"done":t.end<=now||t.status==="expired"?"expired":"active";
  const item=t.item||def?.item,quantity=t.quantity||def?.quantity,count=item?availableCount(h,item):0,finished=status==="done";
  entries.push({id:"event:"+t.id,category:"event",title:t.title,status,description:(t.description||def?.news||"Жители обратились за помощью.")+" Поселение: "+p.name+".",objectives:[...(item?[objective("Собрать "+itemName(item)+" × "+quantity+(status==="active"?" ("+Math.min(count,quantity)+"/"+quantity+")":""),finished||status==="active"&&count>=quantity)]:[]),objective("Помочь жителям до окончания события",finished)],reward:(t.gold??def?.gold??0)+" септ. · "+(t.xp??def?.xp??0)+" опыта",deadline:status==="active"?journalDate(t.end):null,target:status==="active"?"locate:"+t.place:null,details:status==="active"?"events:"+t.place:null});
 }
 entries.push({id:"misc:exploration",category:"misc",title:"Исследование Скайрима",status:"note",description:"Мои открытия и путешествия по Скайриму. Посещённые города и обнаруженные места остаются на карте.",objectives:[objective("Посещено городов: "+(h.visited||[]).length+" / "+cities.length),objective("Открыто мест: "+(h.discovered||[]).length),objective("Исследовано мест: "+(h.surveyed||[]).length)],links:[...(h.discovered||[]).map(id=>location(id)).filter(Boolean).map(p=>[p.name,"locate:"+p.id]),["Атлас открытий","world-directory"]]});
 for(const c of followers){const r=followerRecord(h,c.id);if(r)entries.push({id:"follower:"+c.id,category:"people",title:c.quest.title+" · "+c.name,status:r.quest==="done"?"done":"active",description:c.quest.text,objectives:[objective(followerQuestTarget(c)||c.quest.title,r.quest==="done")],reward:c.quest.gold+" септ. · "+c.quest.xp+" опыта",details:"followers-directory"});}
 const records=Object.entries(h.localRecords||{}).filter(([id,time])=>localProfile(id)&&Number.isFinite(time)).sort((a,b)=>b[1]-a[1]);
 if(records.length)entries.push({id:"misc:local-records",category:"misc",title:"Местные летописи",status:"note",description:"Записи, прочитанные в новых помещениях.",objectives:[],history:records.map(([id,time])=>({date:journalDate(time),text:localRecordText(localProfile(id))})),links:records.map(([id])=>[localProfile(id).place.name,"site-info:"+id])});
 const advice=counselRecords(h);if(advice.length)entries.push({id:"misc:counsel",category:"misc",title:"Советы жителей",status:"note",description:"Мысли и советы, записанные во время разговоров. Последние 40 записей.",objectives:[],history:advice.map(a=>({date:journalDate(a.time),text:a.name+" · "+counselLabels[a.kind]+": "+a.text})),links:[...new Map(advice.map(a=>[a.npc,[a.name,"npc-map:"+a.npc]])).values()]});
 entries.push({id:"misc:people",category:"misc",title:"Знакомства",status:"note",description:"Люди, с которыми мне довелось познакомиться в путешествиях.",objectives:[],links:npcs.filter(n=>h.npcMemory?.[n.id]?.meetings>0).map(n=>[n.name,"npc-map:"+n.id])});
 entries.push({id:"misc:history",category:"misc",title:"Хроника путешествий",status:"note",description:"Последние записи о моих приключениях.",objectives:[],history:(h.history||[]).map(x=>({text:x.text,date:journalDate(x.time)}))});
 const order={active:0,note:1,done:2,expired:3};return entries.sort((a,b)=>order[a.status]-order[b.status]);
}
export function playerStats(h,now){
 if(!h)return {};
 const s=statisticsFor(h),v=vitalsAt(h,now),memory=Object.values(h.npcMemory||{}),contracts=Object.values(h.localContracts||{}).reduce((n,m)=>n+(m.total||0),0),minutes=Math.floor(s.onlineMs/60000),p=nearbyLocation(worldPosition(h,now));
 return {
 general:[["Имя",h.name],["Раса",races[h.race]?.[0]||"—"],["Уровень",level(h.xp)],["Опыт",h.xp],["Септимы",h.gold],["Здоровье",Math.floor(v.health)+" / "+v.maxHealth],["Магия",Math.floor(v.magicka)+" / "+v.maxMagicka],["Выносливость",Math.floor(v.stamina)+" / "+v.maxStamina],["Фракция",h.faction||"Вольный странник"],["Благословение",guardianNames[h.guardian]||"Нет"],["Время на сервере*",Math.floor(minutes/60)+" ч. "+minutes%60+" мин."]],
 quests:[["Основных заданий выполнено",(h.completed||[]).length],["Авторских сюжетов завершено",storyQuests.filter(q=>storyRecord(h,q)?.status==="done").length],["Городских контрактов выполнено",contracts],["Поручений жителей выполнено",memory.filter(m=>m.task==="done").length],["Событий выполнено (учтённых)",s.eventsDone],["Активных заданий",questEntries(h,now).filter(q=>q.status==="active").length],["Знакомых жителей",memory.filter(m=>m.meetings>0).length],["Титулов тана",(h.thanes||[]).length]],
 travel:[["Местоположение",p?.name||"Дикая местность"],["Посещено городов",(h.visited||[]).length+" / "+cities.length],["Открыто локаций",new Set([...(h.visited||[]),...(h.discovered||[])]).size],["Исследовано мест",(h.surveyed||[]).length],["Начато переходов*",s.journeys],["Поездок на повозках*",s.carriageTrips],["Пройдено единиц карты*",traveledDistance(h,now).toFixed(2)]],
 economy:[["Предметов куплено*",s.bought],["Предметов продано*",s.sold],["Ресурсов собрано*",s.gathered],["Предметов изготовлено",h.crafted||0],["Домов приобретено",Object.keys(h.properties||{}).length]]
 };
}
