import {economyDay,stockKey} from "../../public/economy.js";
import {currentLocation,city} from "../../public/world.js";
import {deliveryRevision} from "../../public/caravans.js";
const q=(db,sql,...args)=>db.prepare(sql).bind(...args);
export async function readMarket(db,hero,now){
 const place=currentLocation(hero)?.id,day=economyDay(now);
 if(!city(place))return {place:null,day,deltas:{}};
 const rows=(await q(db,"SELECT shop,item,delta FROM market_stock WHERE place=? AND day=?",place,day).all()).results;
 return {place,day,deliveryRevision:deliveryRevision(place,now),deltas:Object.fromEntries(rows.map(r=>[stockKey(r.shop,r.item),r.delta]))};
}
export async function saveTrade(db,row,hero,trade,now){
 const {place,shop,item,day,delta,nextDelta}=trade;
 const update=q(db,`UPDATE users SET state=?,version=version+1,seen=? WHERE id=? AND version=?
  AND COALESCE((SELECT delta FROM market_stock WHERE place=? AND shop=? AND item=? AND day=?),0)=?
  AND NOT EXISTS (SELECT 1 FROM market_stock WHERE place=? AND shop=? AND item=? AND day>?)`,
  JSON.stringify(hero),now,row.id,row.version,place,shop,item,day,delta,place,shop,item,day);
 const stock=q(db,`INSERT INTO market_stock(place,shop,item,day,delta)
  SELECT ?,?,?,?,? WHERE changes()=1
  ON CONFLICT(place,shop,item) DO UPDATE SET day=excluded.day,delta=excluded.delta`,place,shop,item,day,nextDelta);
 const results=await db.batch([update,stock]);
 return Number(results[0].meta.changes)===1&&Number(results[1].meta.changes)===1;
}
