import {guilds,guildById} from "./data/guilds.js";
import {npcs,npcById} from "./npcs.js";
import {npcMotion} from "./npc-movement.js";
import {factionActivities,FACTION_EPOCH} from "./faction-schedule.js";
import {WORLD_HOUR,WORLD_DAY} from "./world-calendar.js";
const members=new Map(guilds.map(g=>[g.id,Object.freeze(npcs.filter(n=>n.guildMember===g.id))]));
export function factionLife(id,now){
 const g=guildById(id);if(!g)return null;
 const roster=members.get(id).map(npc=>({npc,motion:npcMotion(npc,now)})),present=roster.filter(r=>r.motion.interior?.building==="guild-"+id);
 const activities={};
 for(const {motion} of present)if(motion.faction)activities[motion.faction.id]=(activities[motion.faction.id]||0)+1;
 const next=[12,18,19].flatMap(h=>[0,1].map(d=>({hour:h,time:(Math.floor(now/WORLD_DAY)+d)*WORLD_DAY+h*WORLD_HOUR,id:h===12?"meal":h===18?"meeting":"study"}))).filter(x=>x.time>now&&x.time>=FACTION_EPOCH).sort((a,b)=>a.time-b.time)[0]||null;
 return {guild:id,roster,present:present.length,activities,next};
}
export function factionColleagues(npc,now){
 if(!npc.guildMember)return [];
 const roster=members.get(npc.guildMember)||[];
 const day=Math.floor(now/WORLD_DAY),first=Math.max(Math.floor(FACTION_EPOCH/WORLD_DAY),day-6);
 let meetings=0;
 for(let d=first;d<=day;d++){const end=d*WORLD_DAY+19*WORLD_HOUR;if(end<=now)meetings++;}
 return roster.filter(n=>n.id!==npc.id).map(n=>({npc:n,kind:meetings>=3?"Близкий товарищ":"Товарищ по организации",meetings}));
}
export function factionOverview(now){return guilds.map(g=>factionLife(g.id,now));}
