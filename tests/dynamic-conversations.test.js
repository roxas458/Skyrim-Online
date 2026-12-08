import test from "node:test";
import assert from "node:assert/strict";
import {scheduledConversations,audibleConversation,speakersNear,CONVERSATION_SLOT,TURN_MS} from "../public/dynamic-conversations.js";
import {npcById} from "../public/npcs.js";
import {npcMotion} from "../public/npc-movement.js";
import {culturalTopics} from "../public/data/npcs/dynamic-conversations.js";
const day=Date.UTC(2026,11,7);
const examples=[];
for(const place of ["whiterun","riften","merryfair-farm","angas-mill"]){
 for(let i=12;i<44;i++){
  const t=day+i*CONVERSATION_SLOT;
  const list=scheduledConversations(place,t);
  if(list.length)examples.push({place,t,list});
 }
}
test("world-clock exchanges have stable real speakers, alternating turns and a bounded pair budget",()=>{
 assert.ok(examples.length>0);
 assert.equal(culturalTopics.length,10);
 const topics=new Set();
 for(const {place,t,list} of examples){
  assert.deepEqual(scheduledConversations(place,t+1000),list);
  assert.ok(list.length<=4);
  const speakers=list.flatMap(c=>c.speakers);assert.equal(new Set(speakers).size,speakers.length);
  for(const c of list){
   assert.equal(c.place,place);assert.equal(c.start,t);assert.equal(c.end-c.start,4*TURN_MS);
   assert.equal(c.lines.length,4);assert.deepEqual(c.lines.map(l=>l.npc),[...c.speakers,...c.speakers]);
   assert.ok(speakersNear(...c.speakers.map(id=>npcMotion(npcById(id),t))));
   for(const l of c.lines){assert.equal(l.name,npcById(l.npc).name);assert.ok(l.text);assert.ok(l.rate>0);assert.equal(l.topic,c.topic);}
   topics.add(c.topic.split(":")[0]);
  }
 }
 assert.ok(topics.size>=3);
});
test("different listeners receive the same current turn, not a restarted script",()=>{
 const c=examples[0].list[0],t=c.start+TURN_MS+10;
 const entries=c.speakers.map((id,i)=>({npc:npcById(id),motion:npcMotion(npcById(id),c.start),range:.1+i*.01}));
 const one=audibleConversation([c],entries,t),two=audibleConversation([c],entries.map(e=>({...e,range:.2})).reverse(),t);
 assert.equal(one.index,1);assert.deepEqual(one.line,two.line);assert.equal(one.conversation.id,two.conversation.id);
 assert.equal(audibleConversation([c],entries,c.end),null);
 assert.equal(audibleConversation([c],entries.slice(0,1),t),null);
 assert.equal(audibleConversation([c],entries.map((e,i)=>i?{...e,range:1}:e),t),null);
 assert.equal(audibleConversation([c],entries.map((e,i)=>i?{...e,motion:{...e.motion,moving:true}}:e),t),null);
});
test("interior distance, different rooms, travel and movement are respected",()=>{
 const base={place:"whiterun",available:true,visible:true,moving:false,travelling:false,position:{x:50,y:50}};
 const room=(building,x)=>({...base,interior:{building,position:{x,y:50}}});
 assert.equal(speakersNear(room("a",10),room("a",35)),true);
 assert.equal(speakersNear(room("a",10),room("a",80)),false);
 assert.equal(speakersNear(room("a",10),room("b",10)),false);
 assert.equal(speakersNear(room("a",10),base),false);
 assert.equal(speakersNear(base,{...base,travelling:true}),false);
 assert.equal(speakersNear(base,{...base,available:false}),false);
 assert.equal(speakersNear(base,{...base,place:"riften"}),false);
});
