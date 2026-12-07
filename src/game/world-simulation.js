import {cities} from "../../public/world.js";
import {settlementIds,developmentState} from "../../public/development.js";
import {calendarAt} from "../../public/world-calendar.js";
import {ensureWarehouse} from "./market-store.js";
import {readCivilWar} from "./civil-war-store.js";
const cache=new WeakMap();
// Cache only a completed day or an in-flight job; the persisted city revisions are the authority.
// Independent worker instances may race safely using the warehouse compare-and-swap.
export async function advanceWorld(db,now){
 const day=calendarAt(now).absoluteDay,previous=cache.get(db);
 if(previous?.day>=day)return previous.promise;
 const promise=(async()=>{
  if(previous)await previous.promise.catch(()=>{});
  await readCivilWar(db,now);
  const rows=(await db.prepare("SELECT place,day FROM market_warehouse").bind().all()).results;
  const last=new Map(rows.map(r=>[r.place,r.day]));
  for(const place of settlementIds)if(!(last.get(place)>=day))await ensureWarehouse(db,place,day);
  return {day,cities:cities.length};
 })();
 const job={day,promise};cache.set(db,job);
 try{return await promise;}catch(e){if(cache.get(db)===job)cache.delete(db);throw e;}
}
export async function readWorldEconomy(db,now){
 await advanceWorld(db,now);
 const rows=(await db.prepare("SELECT place,day,revision,state FROM market_warehouse").bind().all()).results;
 const byPlace=new Map(rows.map(r=>[r.place,r]));
 return cities.map(c=>{const row=byPlace.get(c.id),state=row?JSON.parse(row.state):null;return {place:c.id,day:row?.day??null,revision:row?.revision??0,flow:state?.flow??null,development:developmentState(c.id,state?.development)};});
}
