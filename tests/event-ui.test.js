import test from "node:test";import assert from "node:assert/strict";
import {activeEvents,EVENT_EPOCH} from "../public/world-events.js";
import {WORLD_DAY} from "../public/world-calendar.js";
import {eventCard,eventJournal,eventDialog} from "../public/ui/event-view.js";
import {createHero,act} from "../src/game.js";
import {location,pointOf} from "../public/world.js";
test("local event UI shows only locally valid actions and journal reflects saved completion",()=>{
 const now=(EVENT_EPOCH+4)*WORLD_DAY+720000,e=activeEvents(now)[0],hero=createHero("Путник",0),btn=(label,key)=>label+":"+key;
 hero.position=pointOf(location(e.place==="whiterun"?"riften":"whiterun"));assert.ok(!eventCard(e,hero,now,String,btn).includes("event-accept:"));
 hero.position=pointOf(location(e.place));assert.ok(eventCard(e,hero,now,String,btn).includes("event-accept:"+e.id));
 act(hero,{type:"event-accept",event:e.id},now);assert.ok(eventJournal(hero,now,String,btn).includes(e.title));
 hero.inventory[e.item]=e.quantity;assert.ok(eventCard(e,hero,now,String,btn).includes("event-deliver:"+e.id));
 act(hero,{type:"event-deliver",event:e.id},now);assert.ok(eventCard(e,hero,now,String,btn).includes("Поручение выполнено"));
 let html="";eventDialog("world-events",{hero,now:()=>now,esc:String,btn,shell:(title,body)=>{html=title+body;},notify:()=>{throw Error("unexpected notification")}});assert.ok(html.includes("Хроники Скайрима"));assert.ok(html.includes(e.title));
});
