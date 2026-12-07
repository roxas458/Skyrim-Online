import {guilds} from "./guilds.js";
import {city,mapAspect} from "../world.js";
const o=(id,name,type,x,y,w,h,action)=>({id,name,type,x,y,w,h,action});
export const guildHalls=Object.freeze(guilds.map(g=>{
 const c=city(g.city),a=1.28;
 return Object.freeze({id:"guild-"+g.id,kind:"guild",guild:g.id,place:g.city,name:g.hq,door:{x:c.x+Math.cos(a)*.67/mapAspect,y:c.y+Math.sin(a)*.67},objects:[
 o("exit","Дверь на улицу","door",50,95,12,5,"exit"),
 o("guild-desk","Стол представителя","table",50,20,24,12,"guild-info:"+g.id),
 o("shelf","Библиотека","shelf",15,44,10,20,"bookshelf"),
 o("bench","Скамья","bench",83,55,16,8,"sit"),
 o("table","Стол собраний","table",50,55,20,12,"sit"),
 o("banner","Знамя организации","tablet",83,18,12,10,"guild-info:"+g.id)
 ]});
}));
