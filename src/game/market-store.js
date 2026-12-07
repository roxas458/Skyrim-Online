import {readCivilWar} from "./civil-war-state.js";
import {applyProvinceEconomy} from "../../public/provinces.js";
import {economyDay,stockKey} from "../../public/economy.js";
import {currentLocation,city} from "../../public/world.js";
import {deliveryRevision,deliveryStock,CARAVAN_DAY} from "../../public/caravans.js";
import {seedWarehouse,advanceWarehouse,warehouseDeltas} from "../../public/warehouse.js";
import {settlementIds,developmentState,merchantCapacity} from "../../public/development.js";
const q=(db,sql,...args)=>db.prepare(sql).bind(...args);
const get=(db,place)=>q(db,"SELECT day,revision,state FROM market_warehouse WHERE place=?",place).first();
export async function ensureWarehouse(db,place,day){
 for(let attempt=0;attempt<8;attempt++){
  const row=await get(db,place);
  if(!row){
   const old=(await q(db,"SELECT shop,item,day,delta FROM market_stock WHERE place=?",place).all()).results;
   const seed=seedWarehouse(place,day);
   // Preserve the last recorded legacy trade delta as far as the current stock allows.
   for(const r of old){const key=stockKey(r.shop,r.item);if(Object.hasOwn(seed.counts,key)&&r.day===day)seed.counts[key]+=r.delta;}
   await q(db,"INSERT OR IGNORE INTO market_warehouse(place,day,revision,state) VALUES(?,?,0,?)",place,day,JSON.stringify(seed)).run();
   continue;
  }
  if(row.day>=day)return row;
  const war=await readCivilWar(db,day*CARAVAN_DAY);
  const state=applyProvinceEconomy(place,advanceWarehouse(place,JSON.parse(row.state),row.day,day),war.state,day);
  await q(db,"UPDATE market_warehouse SET day=?,revision=revision+1,state=? WHERE place=? AND revision=?",day,JSON.stringify(state),place,row.revision).run();
 }
 throw Error("Warehouse contention");
}
export async function readMarket(db,hero,now){
 const place=currentLocation(hero)?.id,day=economyDay(now);
 if(!city(place))return {place:null,day,deltas:{}};
 const row=await ensureWarehouse(db,place,day),warehouse=JSON.parse(row.state);
 return {place,day:row.day,revision:row.revision,deliveryRevision:deliveryRevision(place,now),deltas:warehouseDeltas(place,warehouse,row.day),flow:warehouse.flow,development:developmentState(place,warehouse.development)};
}
export async function saveTrade(db,row,hero,trade,now){
 const {place,shop,item,day,delta,nextDelta,revision}=trade;
 const warehouse=await get(db,place);
 if(!warehouse||warehouse.day!==day||warehouse.revision!==revision)return false;
 const state=JSON.parse(warehouse.state),key=stockKey(shop,item);
 if(!Object.hasOwn(state.counts,key))state.counts[key]=seedWarehouse(place,day).counts[key];
 if(!Number.isFinite(state.counts[key]))return false;
 state.counts[key]+=nextDelta-delta;
 state.development=developmentState(place,state.development);
 if(trade.cashDelta!==undefined){const cash=state.development.merchantCash[shop]+trade.cashDelta;if(cash<0)return false;state.development.merchantCash[shop]=Math.min(merchantCapacity(state.development,shop),cash);state.development.treasury=Math.min(50000,state.development.treasury+(trade.tax||0));}
 const update=q(db,`UPDATE users SET state=?,version=version+1,seen=? WHERE id=? AND version=?
  AND EXISTS (SELECT 1 FROM market_warehouse WHERE place=? AND day=? AND revision=?)`,
  JSON.stringify(hero),now,row.id,row.version,place,day,revision);
 const stock=q(db,`UPDATE market_warehouse SET state=?,revision=revision+1 WHERE place=? AND day=? AND revision=? AND changes()=1`,
  JSON.stringify(state),place,day,revision);
 const results=await db.batch([update,stock]);
 return Number(results[0].meta.changes)===1&&Number(results[1].meta.changes)===1;
}

export async function readDevelopment(db,place,now){
 if(!settlementIds.includes(place))return null;
 const row=await ensureWarehouse(db,place,economyDay(now));
 return {place,day:row.day,revision:row.revision,state:developmentState(place,JSON.parse(row.state).development)};
}
export async function saveDevelopment(db,row,hero,write,now){
 const {place,day,revision}=write,warehouse=await get(db,place);
 if(!warehouse||warehouse.day!==day||warehouse.revision!==revision)return false;
 const state=JSON.parse(warehouse.state);state.development=write.state;
 const results=await db.batch([
 q(db,"UPDATE users SET state=?,version=version+1,seen=? WHERE id=? AND version=? AND EXISTS (SELECT 1 FROM market_warehouse WHERE place=? AND day=? AND revision=?)",JSON.stringify(hero),now,row.id,row.version,place,day,revision),
 q(db,"UPDATE market_warehouse SET state=?,revision=revision+1 WHERE place=? AND day=? AND revision=? AND changes()=1",JSON.stringify(state),place,day,revision)
 ]);
 return Number(results[0].meta.changes)===1&&Number(results[1].meta.changes)===1;
}
