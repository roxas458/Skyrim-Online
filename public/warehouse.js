import {goods,city} from "./world.js";
import {advanceCommunity} from "./community-economy.js";
import {shops,shopAllows} from "./settlements.js";
import {npcsPresent,npcMotion} from "./npc-movement.js";
import {LIVING_WORLD_EPOCH} from "./npc-life.js";
import {householdDemand} from "./households.js";
import {economyProfiles} from "./data/settlement-economy.js";
import {productionChains} from "./data/production.js";
import {stockBase,stockKey,economyDay} from "./economy.js";
import {deliveryStock,CARAVAN_DAY} from "./caravans.js";
import {seasonalEconomy} from "./regional-weather.js";
import {eventEconomy} from "./world-events.js";
import {developmentState,advanceDevelopment,productionBonus} from "./development.js";
const hash=s=>[...s].reduce((n,c)=>(Math.imul(n,31)+c.charCodeAt(0))>>>0,0);
const goodsById=new Map(goods.map(g=>[g.id,g]));
const products=new Set(productionChains.map(c=>c.output));
const entriesCache=new Map();
function entries(place){
 if(!entriesCache.has(place))entriesCache.set(place,shops(place).flatMap(shop=>goods.filter(g=>shopAllows(shop,g)).map(item=>({shop,item,key:stockKey(shop.id,item.id)}))));
 return entriesCache.get(place);
}
export const MAX_CATCHUP_DAYS=30;
export function seedWarehouse(place,day){
 return {development:developmentState(place),counts:Object.fromEntries(entries(place).map(({shop,item,key})=>[key,stockBase(place,shop,item,day*CARAVAN_DAY)])),flow:{produced:0,consumed:0,delivered:0,processed:0,shortages:0,householdConsumed:0}};
}
// counts exclude deliveries occurring during the current day; these are added at read time.
// A negative stored count can represent purchases against that day's arriving cargo.
export function warehouseDeltas(place,warehouse,day){
 return Object.fromEntries(entries(place).map(({shop,item,key})=>[key,(warehouse.counts[key]??stockBase(place,shop,item,day*CARAVAN_DAY))-stockBase(place,shop,item,day*CARAVAN_DAY)]));
}
export function dailyWarehouse(place,warehouse,day){
 const now=day*CARAVAN_DAY,prevEnd=now-1,profile=economyProfiles[place],present=npcsPresent(place,prevEnd),population=present.length,season=seasonalEconomy(place,prevEnd),event=eventEconomy(place,prevEnd);
 // Count each local resident once per completed day; stock consumption stays bounded and persisted by existing warehouse revisions.
 const dining=new Set();
 if(now- CARAVAN_DAY>=LIVING_WORLD_EPOCH)for(const hour of [11,17]){
  const t=now-CARAVAN_DAY+hour*60000+59000;
  for(const n of npcsPresent(place,t)){const m=npcMotion(n,t);if(!m.moving&&m.interior&&m.routine?.id==="meal")dining.add(n.id);}
 }
 const publicMeals=Math.min(3,Math.ceil(dining.size/4));
 const development=developmentState(place,warehouse.development);
 const counts={...warehouse.counts},flow={produced:0,consumed:0,delivered:0,processed:0,shortages:0,householdConsumed:0};
 if(!city(place)){
  const community=advanceCommunity(place,development.community,day,population,development,publicMeals),entry=community.history.at(-1);
  if(entry?.day===day){flow.produced=entry.foodProduced+entry.materialsProduced;flow.consumed=entry.foodUsed+entry.materialUsed;flow.shortages=entry.shortage;}
  const next=advanceDevelopment(place,development,population,flow);next.community=community;
  return {counts,flow,development:next};
 }
 for(const {shop,item,key} of entries(place)){
  const delivery=deliveryStock(place,shop.id,item.id,prevEnd);
  let count=Math.max(0,(counts[key]??stockBase(place,shop,item,prevEnd))+delivery);
  flow.delivered+=delivery;
  const target=stockBase(place,shop,item,now),capacity=target*2+20;
  // Daily purchases by the simulated residents. Deterministic, bounded and stock-limited.
  const roll=hash(place+":"+key+":"+day)%8;
  const extra=householdDemand(place,present,shop.id,item.id);
  const demand=extra+(shop.id==="inn"&&item.id==="bread"?publicMeals:0)+(shop.id==="market"?(event.demand[item.category]||0):0)+(shop.id==="market"&&item.category==="food"?season.extraFoodDemand:0)+(item.category==="food"?Math.max(1,Math.ceil(population/10)):item.category==="ingredients"||item.category==="materials"?Math.max(1,Math.ceil(population/20)):0)+(profile?.[2]===item.category?1:0)+(roll<Math.min(4,Math.ceil(population/3))?1:0);
  const consumed=Math.min(count,demand);count-=consumed;flow.consumed+=consumed;flow.householdConsumed+=Math.min(extra,Math.max(0,consumed-(demand-extra)));
  if(consumed<demand)flow.shortages++;
  // Raw local production and small background supplier lots; processed market goods use real inputs below.
  const raw=(profile?.[1]===item.category?3+Math.floor(population/15):1)+(roll===0?1:0);
  const factor=(season[item.category]??1)*(event.supply[item.category]??1),scaled=raw*factor*productionBonus(place,development,item.category),adjusted=Math.floor(scaled)+(roll/8<scaled%1?1:0);
  const supply=shop.id==="market"&&products.has(item.id)?0:Math.min(Math.max(0,capacity-count),adjusted);
  counts[key]=count+supply;flow.produced+=supply;
 }
 for(const chain of productionChains){
  const key=stockKey("market",chain.output),item=goodsById.get(chain.output),shop=shops(place)[0];
  if(!Object.hasOwn(counts,key)||!item||!shop)continue;
  const capacity=stockBase(place,shop,item,now)*2+20;
  const batches=Math.max(0,Math.min(chain.limit,Math.floor((capacity-counts[key])/chain.quantity),...Object.entries(chain.input).map(([id,n])=>Math.floor((counts[stockKey("market",id)]||0)/n))));
  for(const [id,n] of Object.entries(chain.input))counts[stockKey("market",id)]-=batches*n;
  counts[key]+=batches*chain.quantity;flow.processed+=batches*chain.quantity;
 }
 return {counts,flow,development:advanceDevelopment(place,development,population,flow)};
}
export function advanceWarehouse(place,state,fromDay,toDay){
 let next=state;
 // Long-offline catch-up is deliberately bounded, preserving the previous inventory as starting stock.
 if(toDay-fromDay>MAX_CATCHUP_DAYS){next=dailyWarehouse(place,next,fromDay+1);}
 for(let day=Math.max(fromDay+1,toDay-MAX_CATCHUP_DAYS+1);day<=toDay;day++)next=dailyWarehouse(place,next,day);
 return next;
}
export function warehouseOverview(place,state,day){
 const stocks=entries(place).filter(e=>e.shop.id==="market").map(({item,key})=>({id:item.id,name:item.name,count:Math.max(0,state.counts[key]+deliveryStock(place,"market",item.id,(day+1)*CARAVAN_DAY-1))}));
 return {flow:state.flow,tracked:stocks.length};
}
