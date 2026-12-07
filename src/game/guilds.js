import {guildById,guildByName,guildRecord,guildJoinStatus,atGuildDesk,chapterProgress,canFieldReport} from "../../public/guilds.js";
import {check,log} from "./core.js";
export function guildAction(h,a,now){
 const t=a.type,g=t==="join"?guildByName(a.faction):guildById(a.guild);
 if(t==="join"&&!g)return null;
 if(!["join","guild-join","guild-accept","guild-report","guild-complete"].includes(t))return null;
 check(g,"Организация не найдена.",409);
 if(t==="join"||t==="guild-join"){
  const reason=guildJoinStatus(h,g,now);check(!reason,reason,409);
  h.guildMemberships||={};h.guildMemberships[g.id]={joinedAt:now,completed:0,active:false,field:false};
  h.faction||=g.name;log(h,now,"Вступление: "+g.name);return h;
 }
 const r=guildRecord(h,g.id);check(r,"Сначала вступи в организацию.",409);
 const c=g.chapters[r.completed];check(c,"Сюжетная линия завершена.",409);
 if(t==="guild-report"){check(canFieldReport(h,g,c)&&!r.field,"Отметка недоступна.",409);r.field=true;log(h,now,"Путевая отметка: "+c.title);}
 else{
  check(atGuildDesk(h,g.id,now),"Подойди к представителю в штаб-квартире.",409);
  if(t==="guild-accept"){check(!r.active,"Задание уже принято.",409);r.active=true;r.field=false;log(h,now,"Принято: "+c.title);}
  else{
   check(r.active&&chapterProgress(h,g,c)>=c.count,"Выполни цель задания.",409);
   if(c.kind==="supply")h.inventory[c.target]-=c.count;
   h.gold+=c.gold;h.xp+=c.xp;r.completed++;r.reputation=r.completed*10;r.active=false;r.field=false;
   log(h,now,"Глава завершена: "+c.title+" · "+g.ranks[r.completed]);
  }
 }
 h.guildMemberships||={};h.guildMemberships[g.id]=r;return h;
}
