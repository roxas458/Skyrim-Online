import test from "node:test";
import assert from "node:assert/strict";
import {createHero,act} from "../src/game.js";
import {MAIN_STORY} from "../public/prologue.js";
import {campaignState,campaignReply} from "../public/campaign.js";
import {storyCharacters} from "../public/data/story-characters.js";
import {storyById,storyStage,storyRecord} from "../public/story-quests.js";
import {npcById,npcSchedule,memoryFor,npcsAt} from "../public/npcs.js";
import {npcMotion} from "../public/npc-movement.js";
import {dungeonById} from "../public/dungeons.js";
import {campaignMarkup} from "../public/ui/campaign-view.js";
import {questEntries} from "../public/quest-journal.js";
const t=12*60000,btn=(n,k)=>n+":"+k;
function near(h,id){const m=npcMotion(npcById(id),t);h.position={...m.position};h.place=m.place;h.journey=null;h.interior=m.interior?{building:m.interior.building,position:{...m.interior.position},move:null}:null;}
function legacy(route="community"){const h=createHero("Путник",0);for(const [i,id] of MAIN_STORY.slice(0,3).entries())h.storyProgress[id]={status:"done",stage:2,route:["witness","reach",route][i],history:[],finished:t};return h;}
test("three original characters are real scheduled residents, old campaigns can continue",()=>{
 assert.equal(MAIN_STORY.length,6);
 for(const n of storyCharacters){assert.equal(npcById(n.id),n);assert.ok(npcsAt(n.place).includes(n));assert.ok(npcSchedule(n,t).available);assert.equal(npcMotion(n,t).place,n.place);}
 const h=legacy(),s=campaignState(h);assert.equal(s.completed,3);assert.equal(s.next.id,"forgotten-witness");assert.equal(s.next.status,"available");assert.equal(s.chapters[4].status,"locked");assert.ok(questEntries(h,t).some(q=>q.id==="main:campaign"&&q.target==="npc-locate:dragonbridge-archive-witness"));
 assert.ok(campaignMarkup(h,String,btn).includes("story-info:forgotten-witness"));
});
test("both extended paths validate sequential goals, persist evidence and apply distinct endings once",()=>{
 for(const routes of [["testimony","saarthal","council"],["correspondence","labyrinthian","keepers"]]){
  let h=legacy(routes[2]==="council"?"public":"community"),q=storyById(MAIN_STORY[3]);
  near(h,storyById(MAIN_STORY[4]).first.npc);assert.throws(()=>act(h,{type:"story-start",quest:MAIN_STORY[4]},t));
  near(h,q.first.npc);act(h,{type:"story-start",quest:q.id},t);
  for(const [i,id] of MAIN_STORY.slice(3).entries()){
   q=storyById(id);
   for(let stage=0;stage<3;stage++){
    const s=storyStage(q,storyRecord(h,q));near(h,s.npc);
    const a={type:"story-advance",quest:id,stage,...(stage===0?{choice:routes[i]}:{})};
    if(s.kind==="book"){assert.throws(()=>act(h,a,t));h.readBooks[s.target]={furthest:s.count};}
    if(s.kind==="dungeon"){assert.throws(()=>act(h,a,t));for(const r of dungeonById(s.target).floors)h.dungeonProgress[r.id]={solved:true,step:3};}
    act(h,a,t);
   }
   assert.equal(storyRecord(h,q).status,"done");assert.throws(()=>act(h,{type:"story-advance",quest:id,stage:2},t));h=JSON.parse(JSON.stringify(h));
  }
  const s=campaignState(h),title=routes[2]==="council"?"Хранитель печати":"Свидетель девяти владений",ally=routes[2]==="council"?storyCharacters[0]:storyCharacters[1];
  assert.equal(s.completed,6);assert.equal(s.evidence.length,6);assert.equal(s.title,title);assert.equal(s.next,null);assert.ok(memoryFor(h,ally.id).trust>=5);assert.ok(campaignReply(h,ally).includes(title));assert.ok(campaignMarkup(h,String,btn).includes(title));
 }
});
