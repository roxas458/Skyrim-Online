import test from "node:test";
import assert from "node:assert/strict";
import {newAtlasPoints} from "../public/data/atlas-expansion-2.js";
import {localProfile,localRooms,localResidents} from "../public/location-development.js";
import {dungeonById} from "../public/dungeons.js";
import {npcsAt} from "../public/npcs.js";
import {goods,pointOf,location} from "../public/world.js";
import {buildingById,objectsFor,entryPoint,objectApproach,interiorPath,INTERIOR_EPOCH} from "../public/interiors.js";
import {localMarketItems,localMarketQuote,localMarketAccess,LOCAL_LIMIT} from "../public/local-market.js";
import {localMarketMarkup} from "../public/ui/local-market-view.js";
import {createHero,act} from "../src/game.js";
const t=INTERIOR_EPOCH+12*60000+59000,place="merryfair-farm";
function atCounter(h,now=t){
 h.position=pointOf(location(place));h.journey=null;h.interior=null;
 const room=buildingById(place+"-hall");
 act(h,{type:"interior-enter",building:room.id},now);
 const counter=objectsFor(room).find(o=>o.action==="site-market");
 const target=objectApproach(room,counter,entryPoint());assert.ok(interiorPath(room,entryPoint(),target));
 h.interior.position=target;
}
test("every second-wave location has a profile; 113 rooms, 36 residents and 9 stalls",()=>{
 assert.equal(newAtlasPoints.length,142);
 assert.equal(localRooms.filter(p=>p.place.atlasWave===2).length,113);
 assert.equal(localResidents.filter(n=>localProfile(n.place).place.atlasWave===2).length,36);
 const shops=newAtlasPoints.filter(p=>localProfile(p.id).localMarket);
 assert.equal(shops.length,9);
 for(const p of newAtlasPoints){const q=localProfile(p.id);assert.ok(q.story);assert.equal(p.exteriorOnly,!q.room);if(q.localMarket){assert.equal(npcsAt(p.id).filter(n=>n.role==="merchant").length,1);assert.ok(localMarketItems(p.id).length>=5);}else assert.equal(npcsAt(p.id).length,0);}
});
test("new dungeons retain source anchors and valid loot",()=>{
 for(const id of ["raldbthar","irkngthand","arkngthamz","lost-valkygg","dimhollow-crypt","forsaken-cave","castle-volkihar","fort-greenwall"]){
  const d=dungeonById(id);assert.equal(d.floors.length,3);
  for(const r of d.floors){assert.deepEqual(r.door,pointOf(location(id)));for(const item of Object.keys(r.reward.items))assert.ok(goods.some(g=>g.id===item));}
 }
});
test("rural trades require the correct counter and opening hours, enforce stock and survive save/load",()=>{
 let h=createHero("Путник",0);h.gold=1000;
 const buy={type:"site-trade",place,item:"wheat",mode:"buy",quantity:LOCAL_LIMIT};
 assert.throws(()=>act(h,buy,t));atCounter(h);
 assert.ok(localMarketAccess(h,place,t));
 assert.throws(()=>act(h,{...buy,place:"salvius-farm"},t));assert.throws(()=>act(h,{...buy,item:"diamond"},t));
 assert.throws(()=>act(h,{...buy,quantity:-1},t));assert.throws(()=>act(h,{...buy,quantity:7},t));
 const offer=localMarketQuote(h,place,"wheat",t);act(h,buy,t);assert.equal(h.inventory.wheat,LOCAL_LIMIT);assert.equal(h.gold,1000-offer.buy*LOCAL_LIMIT);
 h=JSON.parse(JSON.stringify(h));assert.equal(localMarketQuote(h,place,"wheat",t).stock,0);assert.throws(()=>act(h,{...buy,quantity:1},t));
 act(h,{...buy,mode:"sell",quantity:2},t);assert.equal(h.inventory.wheat,LOCAL_LIMIT-2);assert.equal(h.gold,1000-offer.buy*LOCAL_LIMIT+offer.sell*2);
 assert.ok(localMarketMarkup(h,place,t,String,(n,k)=>n+":"+k).includes("site-trade:"+place+":wheat:sell"));
 assert.throws(()=>act(h,{...buy,quantity:1},t+8*60000));assert.equal(localMarketQuote(h,place,"wheat",t+1440000).stock,LOCAL_LIMIT);
});
