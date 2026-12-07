import test from "node:test";import assert from "node:assert/strict";
import {EVENT_EPOCH,eventAt,eventById,activeEvents,eventEconomy,eventTypes,eventStatus} from "../public/world-events.js";
import {WORLD_DAY} from "../public/world-calendar.js";
import {goods,location,pointOf,distance,tradeQuote,city} from "../public/world.js";
import {npcs,npcById} from "../public/npcs.js";
import {npcMotion} from "../public/npc-movement.js";
import {dialogueView} from "../public/dialogue.js";
import {shops} from "../public/settlements.js";
import {stockBase,stockState,economyQuote} from "../public/economy.js";
import {seedWarehouse,dailyWarehouse} from "../public/warehouse.js";
import {createHero,act} from "../src/game.js";
import {caravans,caravanPlan,scheduledCaravanPlan,caravanMotion,arrivalAtOrBefore,deliveryStock,CARAVAN_CYCLE} from "../public/caravans.js";
const epoch=EVENT_EPOCH*WORLD_DAY;
test("events are deterministic, bounded and all six templates appear",()=>{
 const types=new Set();for(let i=0;i<60;i++){const t=epoch+i*WORLD_DAY+720000,events=activeEvents(t);assert.deepEqual(events,activeEvents(t));for(const e of events){types.add(e.type);assert.equal(eventById(e.id,t).id,e.id);assert.ok(t>=e.start&&t<e.end);assert.equal(eventById(e.id,e.end),null);assert.ok(goods.some(g=>g.id===e.item));}}assert.equal(types.size,Object.keys(eventTypes).length);
});
test("event quests validate presence, supplies, expiry and prevent duplicate rewards",()=>{
 let t=epoch+4*WORLD_DAY+720000,e=activeEvents(t)[0],h=createHero("Путник",0);h.position=pointOf(location(e.place==="whiterun"?"riften":"whiterun"));
 assert.throws(()=>act(h,{type:"event-accept",event:e.id},t),/прибуд/);
 h.position=pointOf(location(e.place));act(h,{type:"event-accept",event:e.id},t);
 assert.equal(eventStatus(h,e),"active");assert.throws(()=>act(h,{type:"event-deliver",event:e.id},t),/припасов/);
 h.inventory[e.item]=e.quantity;const gold=h.gold,xp=h.xp;act(h,{type:"event-deliver",event:e.id},t);
 assert.equal(h.gold,gold+e.gold);assert.equal(h.xp,xp+e.xp);assert.equal(h.inventory[e.item],0);
 assert.throws(()=>act(h,{type:"event-deliver",event:e.id},t));assert.throws(()=>act(h,{type:"event-accept",event:e.id},t));assert.throws(()=>act(h,{type:"event-accept",event:e.id},e.end));
});
test("delayed caravan pauses continuously and supplies arrive only at actual arrival",()=>{
 let found=null;
 for(const c of caravans)for(let k=0;k<12&&!found;k++){const p=scheduledCaravanPlan(c,epoch+k*CARAVAN_CYCLE);if(p.delay)found={c,p};}
 assert.ok(found);const {c,p}=found,mid=p.start+p.depart+Math.floor(p.duration/2),actual=p.start+p.arrive;
 assert.ok(p.homeAt<CARAVAN_CYCLE);assert.equal(caravanMotion(c,mid+1).delayed,true);
 assert.ok(distance(caravanMotion(c,mid-1).position,caravanMotion(c,mid+1).position)<.001);
 assert.deepEqual(caravanMotion(c,mid+1).position,caravanMotion(c,mid+p.delay-1).position);
 assert.ok(arrivalAtOrBefore(c,actual-1)<actual);assert.equal(arrivalAtOrBefore(c,actual),actual);
 assert.equal(caravanMotion(c,actual).stage,"unloading");assert.equal(caravanMotion(c,actual-1).stage,"outbound");
});

test("event news comes from the actual local NPC and remains a validated dialogue branch",()=>{
 const t=epoch+4*WORLD_DAY+720000,e=activeEvents(t)[0],n=npcs.find(n=>npcMotion(n,t).place===e.place&&npcMotion(n,t).available&&!npcMotion(n,t).interior),h=createHero("Путник",0);
 assert.ok(n);h.position=pointOf(npcMotion(n,t).position);act(h,{type:"npc-dialogue",npc:n.id,choice:"news"},t);
 const view=dialogueView(h,n,t);assert.equal(view.news.id,e.id);assert.equal(view.line,e.news);
});
test("event demand modifies actual quotes and daily consumption while stocks remain bounded",()=>{
 let selected=null;
 for(let i=0;i<60&&!selected;i++){const t=epoch+i*WORLD_DAY+720000,e=activeEvents(t).find(e=>city(e.place)&&e.type==="shortage");if(e)selected={e,t};}
 assert.ok(selected);const {e,t}=selected,shop=shops(e.place)[0],item=goods.find(g=>g.id==="bread"),hero=createHero("Путник",0);
 assert.equal(eventEconomy(e.place,t).supply.food,.45);assert.equal(eventEconomy(e.place,t).demand.food,2);
 const delta=-stockBase(e.place,shop,item,t),base=tradeQuote(item,e.place,t,hero);
 assert.equal(economyQuote(item,e.place,shop,t,hero,delta).buy,Math.max(2,Math.round(base.buy*1.25*1.10)));
 const day=Math.floor(t/WORLD_DAY),warehouse=dailyWarehouse(e.place,seedWarehouse(e.place,day),day+1);
 assert.ok(warehouse.flow.consumed>0);assert.ok(Object.values(warehouse.counts).every(n=>Number.isSafeInteger(n)&&n>=0));
});
