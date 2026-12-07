import test from "node:test";
import assert from "node:assert/strict";
import {caravans,caravanPlan,caravanMotion,arrivalAtOrBefore,deliveryStock,deliveryRevision,deliveredToday,CARAVAN_CYCLE,CARAVAN_DAY,CARAVAN_SPEED} from "../public/caravans.js";
import {goods,location,city,distance,validPoint} from "../public/world.js";
import {shops} from "../public/settlements.js";
import {stockBase,stockState,economyQuote,economyDay} from "../public/economy.js";
import {createHero,act} from "../src/game.js";
const c=caravans.find(c=>c.id==="silver"),p=caravanPlan(c);
const at=(c,phase)=>10*CARAVAN_CYCLE+phase-caravanPlan(c).offset;
test("12 routes have valid waypoints, destinations and positive catalog cargo",()=>{
 assert.equal(caravans.length,12);assert.equal(new Set(caravans.map(c=>c.id)).size,12);
 for(const c of caravans){assert.ok(city(c.to));assert.notEqual(c.from,c.to);assert.ok(location(c.from));for(const id of c.route)assert.ok(location(id));for(const [id,n] of Object.entries(c.cargo)){assert.ok(goods.some(g=>g.id===id));assert.ok(Number.isInteger(n)&&n>0);}assert.ok(caravanPlan(c).homeAt<CARAVAN_CYCLE);}
});
test("caravans move continuously at bounded speed and return empty",()=>{
 for(const c of caravans){const p=caravanPlan(c);
  for(const phase of [0,p.depart,p.arrive,p.returnAt,p.homeAt,CARAVAN_CYCLE]){
   const t=at(c,phase),a=caravanMotion(c,t-1),b=caravanMotion(c,t);assert.ok(validPoint(b.position));assert.ok(distance(a.position,b.position)<.001);
  }
  for(const phase of [p.depart+1000,p.returnAt+1000]){
   const t=at(c,phase),a=caravanMotion(c,t),b=caravanMotion(c,t+1000);assert.ok(distance(a.position,b.position)<=CARAVAN_SPEED+.00001);assert.deepEqual(a,caravanMotion(c,t+CARAVAN_CYCLE));
  }
  assert.equal(caravanMotion(c,at(c,p.arrive)).stage,"unloading");assert.deepEqual(caravanMotion(c,at(c,p.returnAt)).cargo,{});
 }
});
test("arrival adds cargo exactly once and only to the destination market for the game day",()=>{
 const t=at(c,p.arrive),id="dwarvenIngot",item=goods.find(g=>g.id===id),shop=shops(c.to)[0];
 assert.equal(deliveredToday(c,t-1),false);assert.equal(deliveredToday(c,t),true);
 assert.equal(arrivalAtOrBefore(c,t),t);
 assert.equal(deliveryStock(c.to,"market",id,t)-deliveryStock(c.to,"market",id,t-1),c.cargo[id]);
 assert.equal(deliveryStock(c.to,"local",id,t),0);
 const delta=-2,before=stockState(c.to,shop,item,t-1,delta),after=stockState(c.to,shop,item,t,delta);
 assert.equal(after.count-before.count,c.cargo[id]);assert.equal(after.delivered,c.cargo[id]);
 assert.equal(stockState(c.to,shop,item,t,delta).count,after.count);
 assert.notEqual(deliveryRevision(c.to,t),deliveryRevision(c.to,t-1));
 const midnight=(economyDay(t)+1)*CARAVAN_DAY;
 assert.equal(deliveredToday(c,midnight),false);assert.equal(deliveryStock(c.to,"market",id,midnight),0);
});
test("delivery reduces price pressure and keeps player purchases in the same delta",()=>{
 const t=at(c,p.arrive),id="dwarvenIngot",item=goods.find(g=>g.id===id),shop=shops(c.to)[0],h=createHero("Путник",0);
 const delta=0-stockBase(c.to,shop,item,t);
 assert.ok(economyQuote(item,c.to,shop,t,h,delta).buy<=economyQuote(item,c.to,shop,t-1,h,delta).buy);
 assert.equal(stockState(c.to,shop,item,t,delta-1).count,stockState(c.to,shop,item,t,delta).count-1);
});
test("server buy consumes delivered stock without creating extra shipment",()=>{
 const c=caravans.find(c=>c.id==="quarry"),p=caravanPlan(c),open=at(c,p.arrive)+1000,h=createHero("Путник",0),id="goldIngot",item=goods.find(g=>g.id===id),shop=shops(c.to)[0];
 const day=economyDay(open),delivered=deliveryStock(c.to,"market",id,open);
 assert.ok(delivered>0);h.position={...location(c.to)};h.gold=10000;
 const delta=-stockBase(c.to,shop,item,open),ctx={market:{place:c.to,day,deltas:{["market:"+id]:delta}}};
 act(h,{type:"buy",item:id},open,ctx);assert.equal(ctx.trade.nextDelta,delta-1);assert.equal(h.inventory[id],1);
 assert.equal(stockState(c.to,shop,item,open,ctx.trade.nextDelta).count,delivered-1);
});

test("caravan directory, destination panels and cargo render read-only details",async()=>{
 const {caravanDialog,settlementTradeRows}=await import("../public/ui/caravan-view.js");
 let html="";const btn=(label,key)=>label+":"+key,ctx={now:()=>at(c,p.arrive),esc:String,btn,shell:(title,body)=>{html=title+body;},notify:()=>{throw Error("unexpected notification")}};
 caravanDialog("caravan-directory",ctx);for(const route of caravans)assert.ok(html.includes(route.name));
 caravanDialog("caravan:"+c.id,ctx);assert.ok(html.includes("caravan-locate:"+c.id));assert.ok(html.includes("Двемерский слиток"));
 assert.ok(settlementTradeRows(c.to,ctx.now(),String,btn).includes(c.name));
});
