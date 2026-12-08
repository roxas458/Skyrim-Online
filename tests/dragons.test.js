import test from "node:test";
import assert from "node:assert/strict";
import {dragons,DRAGON_EPOCH,dragonFlight,dragonMotion,activeDragons,nearbyDragons,regionalDragonNews,dragonResidentLine,dragonJournal} from "../public/dragons.js";
import {dragonDirectory,dragonNewsMarkup} from "../public/ui/dragon-view.js";
import {WORLD_DAY,WORLD_HOUR} from "../public/world-calendar.js";
import {validPoint} from "../public/world.js";
import {createHero,act} from "../src/game.js";
import {wildlife} from "../public/wildlife.js";
const t=DRAGON_EPOCH+9*WORLD_HOUR,btn=(n,k)=>n+":"+k;
test("three stable dragons rotate across nine existing holds with deterministic flight windows",()=>{
 assert.equal(dragons.length,3);assert.equal(new Set(dragons.map(d=>d.id)).size,3);
 assert.ok(wildlife.length>=224);assert.ok(wildlife.every(w=>!dragons.some(d=>d.id===w.id)));assert.deepEqual(activeDragons(DRAGON_EPOCH-1),[]);
 const regions=new Set();
 for(const d of dragons)for(let day=0;day<3;day++){
  const f=dragonFlight(d,day);regions.add(f.hold);assert.equal(dragonMotion(d,f.start-1),null);assert.equal(dragonMotion(d,f.end),null);
  const a=dragonMotion(d,f.start),b=dragonMotion(d,f.start+WORLD_HOUR);
  assert.ok(validPoint(a.position)&&validPoint(b.position));assert.notDeepEqual(a.position,b.position);assert.deepEqual(a,dragonMotion(d,f.start));
 }
 assert.equal(regions.size,9);
});
test("local news reflect active and recent flights; residents react without altering quests",()=>{
 const f=dragonFlight(dragons[0],0);
 assert.deepEqual(regionalDragonNews(f.hold,f.start-1),[]);
 assert.ok(regionalDragonNews("helgen",t)[0].active);
 assert.equal(regionalDragonNews(f.hold,f.end)[0].active,false);
 assert.equal(regionalDragonNews(f.hold,f.end+WORLD_DAY).length,0);
 assert.notEqual(dragonResidentLine({role:"guard"},f.hold,t),dragonResidentLine({role:"mage"},f.hold,t));
 assert.ok(dragonNewsMarkup(f.hold,t,String,btn).includes("Дракон замечен"));
});
test("observations require proximity and active flight, are unique per flight, persist without rewards",()=>{
 const h=createHero("Путник",0),d=activeDragons(t)[0],before=structuredClone(h.storyProgress);
 assert.throws(()=>act(h,{type:"dragon-observe",id:d.id},t));
 h.position={...d.position};h.place=d.hold;
 assert.ok(nearbyDragons(h,t).some(e=>e.id===d.id));assert.ok(dragonDirectory(h,t,String,btn).includes("dragon-observe:"+d.id));
 act(h,{type:"dragon-observe",id:d.id},t);assert.throws(()=>act(h,{type:"dragon-observe",id:d.id},t));
 const restored=JSON.parse(JSON.stringify(h));assert.equal(dragonJournal(restored)[0].count,1);
 assert.deepEqual(h.storyProgress,before);assert.equal(h.gold,25);assert.equal(h.xp,0);
 h.interior={building:"whiterun-inn",position:{x:50,y:85},move:null};assert.deepEqual(nearbyDragons(h,t),[]);
 assert.throws(()=>act(h,{type:"dragon-observe",id:d.id},t));
});
