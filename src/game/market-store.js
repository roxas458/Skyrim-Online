import {economyDay,stockKey} from "../../public/economy.js";
import {currentLocation,city} from "../../public/world.js";
import {deliveryRevision,deliveryStock,CARAVAN_DAY} from "../../public/caravans.js";
import {seedWarehouse,advanceWarehouse,warehouseDeltas} from "../../public/warehouse.js";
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
  const state=advanceWarehouse(place,JSON.parse(row.state),row.day,day);
  await q(db,"UPDATE market_warehouse SET day=?,revision=revision+1,state=? WHERE place=? AND revision=?",day,JSON.stringify(state),place,row.revision).run();
 }
 throw Error("Warehouse contention");
}
export async function readMarket(db,hero,now){
 const place=currentLocation(hero)?.id,day=economyDay(now);
 if(!city(place))return {place:null,day,deltas:{}};
 const row=await ensureWarehouse(db,place,day),warehouse=JSON.parse(row.state);
 return {place,day:row.day,revision:row.revision,deliveryRevision:deliveryRevision(place,now),deltas:warehouseDeltas(place,warehouse,row.day),flow:warehouse.flow};
}
export async function saveTrade(db,row,hero,trade,now){
 const {place,shop,item,day,delta,nextDelta,revision}=trade;
 const warehouse=await get(db,place);
 if(!warehouse||warehouse.day!==day||warehouse.revision!==revision)return false;
 const state=JSON.parse(warehouse.state),key=stockKey(shop,item);
 if(!Object.hasOwn(state.counts,key))state.counts[key]=seedWarehouse(place,day).counts[key];
 if(!Number.isFinite(state.counts[key]))return false;
 state.counts[key]+=nextDelta-delta;
 const update=q(db,`UPDATE users SET state=?,version=version+1,seen=? WHERE id=? AND version=?
  AND EXISTS (SELECT 1 FROM market_warehouse WHERE place=? AND day=? AND revision=?)`,
  JSON.stringify(hero),now,row.id,row.version,place,day,revision);
 const stock=q(db,`UPDATE market_warehouse SET state=?,revision=revision+1 WHERE place=? AND day=? AND revision=? AND changes()=1`,
  JSON.stringify(state),place,day,revision);
 const results=await db.batch([update,stock]);
 return Number(results[0].meta.changes)===1&&Number(results[1].meta.changes)===1;
}
