import test from "node:test";
import assert from "node:assert/strict";
import {mkdtemp,rm} from "node:fs/promises";
import {tmpdir} from "node:os";
import {join} from "node:path";
import {openDB} from "../src/sqlite.js";
import {createHero,act} from "../src/game.js";
import {readMarket,saveTrade} from "../src/game/market-store.js";
import {goods,cities} from "../public/world.js";
import {shops} from "../public/settlements.js";
import {economyProfiles} from "../public/data/settlement-economy.js";
import {shopHours,stockBase,stockState,economyQuote,economyDay,settlementSummary} from "../public/economy.js";
const noon=720000,day=1440000,shop=shops("whiterun")[0],item=goods.find(g=>g.id==="bread");
test("all eighteen settlement profiles and business hours",()=>{
 assert.equal(Object.keys(economyProfiles).length,18);
 for(const id of Object.keys(economyProfiles)){const s=settlementSummary(id,noon);assert.ok(s.total>=3);assert.ok(s.production);assert.ok(s.demand);}
 for(const c of cities){for(const s of shops(c.id)){assert.equal(shopHours(s,noon).available,true);assert.equal(shopHours(s,0).available,s.id==="inn");}}
 const h=createHero("Путник",0);assert.throws(()=>act(h,{type:"buy",item:"bread"},0),/закрыт/);assert.doesNotThrow(()=>act(h,{type:"rest"},0));
});
test("stock and price change with net sales and purchases; daily baseline is bounded",()=>{
 const base=stockBase("whiterun",shop,item,noon),h=createHero("Путник",0);
 assert.ok(base>=2);assert.equal(stockState("whiterun",shop,item,noon,-base).count,0);
 assert.ok(economyQuote(item,"whiterun",shop,noon,h,-base).buy>=economyQuote(item,"whiterun",shop,noon,h,0).buy);
 assert.equal(economyDay(noon+day),economyDay(noon)+1);
 assert.throws(()=>act(h,{type:"buy",item:"bread"},noon,{market:{place:"whiterun",day:0,deltas:{"market:bread":-base}}}),/складе/);
});
test("shared stock persists and stale trade cannot update either hero or market",async()=>{
 const dir=await mkdtemp(join(tmpdir(),"skyrim-economy-"));const file=join(dir,"world.sqlite");let db=openDB(file);
 try{
 const a=createHero("Альвен",0),b=createHero("Мирна",0);a.gold=b.gold=10000;
 for(const h of [a,b])await db.prepare("INSERT INTO users(handle,salt,password,state,seen) VALUES(?,?,?,?,?)").bind(h.name,"salt","hash",JSON.stringify(h),noon).run();
 const rowA=await db.prepare("SELECT id,version,state FROM users WHERE handle=?").bind(a.name).first(),rowB=await db.prepare("SELECT id,version,state FROM users WHERE handle=?").bind(b.name).first();
 const ca={market:await readMarket(db,a,noon)},cb={market:await readMarket(db,b,noon)};
 act(a,{type:"buy",item:"bread"},noon,ca);act(b,{type:"buy",item:"bread"},noon,cb);
 assert.equal(await saveTrade(db,rowA,a,ca.trade,noon),true);
 assert.equal(await saveTrade(db,rowB,b,cb.trade,noon),false);
 assert.equal(JSON.parse((await db.prepare("SELECT state FROM users WHERE id=?").bind(rowB.id).first()).state).inventory.bread,undefined);
 assert.equal((await readMarket(db,b,noon)).deltas["market:bread"],-1);
 db.close();db=openDB(file);assert.equal((await readMarket(db,b,noon)).deltas["market:bread"],-1);
 const nextMarket=await readMarket(db,b,noon+day);assert.ok(nextMarket.revision>ca.market.revision);assert.ok(nextMarket.flow.produced>0);
 const fresh=JSON.parse(rowB.state),context={market:await readMarket(db,fresh,noon+day)};
 act(fresh,{type:"buy",item:"bread"},noon+day,context);
 assert.equal(await saveTrade(db,rowB,fresh,context.trade,noon+day),true);
 assert.equal((await readMarket(db,fresh,noon+day)).deltas["market:bread"],context.market.deltas["market:bread"]-1);
 }finally{db.close();await rm(dir,{recursive:true,force:true});}
});
