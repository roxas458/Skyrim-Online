import test from "node:test";
import assert from "node:assert/strict";
import {createHero,act} from "../src/game.js";
import {initialPrologue,advancePrologue,validPrologue,starterKit,initializePrologue,backgrounds,MAIN_STORY} from "../public/prologue.js";
import {goods} from "../public/world.js";
import {equipment} from "../public/settlements.js";
import {storyById,storyRecord,storyStage,storyUnlocked} from "../public/story-quests.js";
import {npcById} from "../public/npcs.js";
import {npcMotion} from "../public/npc-movement.js";
import {questEntries} from "../public/quest-journal.js";
import {prologueMarkup} from "../public/ui/prologue-view.js";
import {openDB} from "../src/sqlite.js";
import {api,snapshot} from "../src/api.js";
const t=12*60000;
function complete(background="traveler"){let p=initialPrologue();for(const answer of ["continue",background,"truth","continue"])p=advancePrologue(p,answer);return p;}
function near(h,id){const m=npcMotion(npcById(id),t);h.position={...m.position};h.place=m.place;h.journey=null;h.interior=m.interior?{building:m.interior.building,position:{...m.interior.position},move:null}:null;}
test("prologue choices proceed in order, and all starter items and equipment exist",()=>{
 assert.equal(advancePrologue(initialPrologue(),"scholar"),null);
 for(const id of Object.keys(backgrounds)){const p=complete(id),h=createHero("Путник",0);assert.ok(validPrologue(p));assert.ok(initializePrologue(h,p,t));assert.deepEqual(h.inventory,starterKit(id));assert.equal(h.gold,25);
 for(const [item,count] of Object.entries(h.inventory)){assert.ok(goods.some(g=>g.id===item),item);assert.ok(count>0);}
 for(const [slot,item] of Object.entries(h.equipped)){assert.equal(equipment[item].slot,slot);assert.equal(h.inventory[item],1);}
 h.inventory.bread=0;assert.equal(initializePrologue(h,p,t),false);assert.equal(h.inventory.bread,0);
 assert.ok(questEntries(h,t).some(q=>q.id==="story:"+MAIN_STORY[0]&&q.category==="main"));
 }
 assert.ok(prologueMarkup(initialPrologue(),String).includes("Пленник без имени"));
});
test("main chapters unlock in sequence, branch choices persist and final reward cannot repeat",()=>{
 const h=createHero("Путник",0);initializePrologue(h,complete(),t);
 const first=storyById(MAIN_STORY[0]),second=storyById(MAIN_STORY[1]),last=storyById(MAIN_STORY[2]);
 near(h,second.first.npc);assert.throws(()=>act(h,{type:"story-start",quest:second.id},t));
 for(const [q,route] of [[first,"witness"],[second,"reach"],[last,"community"]]){
  assert.ok(storyUnlocked(h,q));for(let stage=0;stage<3;stage++){const s=storyStage(q,storyRecord(h,q));near(h,s.npc);if(s.kind==="book")h.readBooks[s.target]={furthest:s.count};act(h,{type:"story-advance",quest:q.id,stage,...(stage===0?{choice:route}:{})},t);}
  assert.equal(storyRecord(h,q).status,"done");assert.equal(storyRecord(h,q).route,route);assert.throws(()=>act(h,{type:"story-advance",quest:q.id,stage:2},t));
 }
 assert.equal(h.xp,115);
});
const req=(body,cookie="")=>new Request("http://localhost/api/register",{method:"POST",headers:{"content-type":"application/json",cookie},body:JSON.stringify(body)});
test("registration validates prologue, gives real starter inventory, and duplicate registration does not replace hero",async()=>{
 const db=openDB(":memory:");try{
 const body={name:"Эйрик",race:0,password:"test-prologue-password",prologue:complete("scholar")};
 assert.equal((await api(req({...body,prologue:{step:4,background:"invalid",promise:"truth"}}),db)).status,409);
 const r=await api(req(body),db);assert.equal(r.status,200);const cookie=r.headers.get("set-cookie").split(";")[0];
 assert.equal((await api(req(body),db)).status,409);
 const snap=await snapshot(new Request("http://localhost/api/world",{headers:{cookie}}),db);assert.deepEqual(snap.hero.inventory,starterKit("scholar"));assert.equal(snap.hero.prologue.background,"scholar");assert.equal(snap.hero.storyProgress[MAIN_STORY[0]].status,"active");
 }finally{db.close();}
});
