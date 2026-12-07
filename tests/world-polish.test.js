import test from "node:test";
import assert from "node:assert/strict";
import {gestureTransform,createMapController} from "../public/ui/map-controller.js";
import {roomNPC,INTERIOR_EPOCH,buildingById,validInteriorPoint} from "../public/interiors.js";
import {npcs,roles} from "../public/npcs.js";
import {npcMotion,npcsPresent} from "../public/npc-movement.js";
import {settlementSummary} from "../public/economy.js";
test("pinch anchors preserve the map point and clamp zoom",()=>{
 const r=gestureTransform(2,{x:10,y:20},{x:30,y:40},{x:50,y:60},2);
 assert.deepEqual(r,{zoom:4,pan:{x:10,y:20}});
 assert.equal(gestureTransform(10,{x:0,y:0},{x:0,y:0},{x:0,y:0},2).zoom,12);
 assert.equal(gestureTransform(1,{x:0,y:0},{x:0,y:0},{x:0,y:0},.2).zoom,1);
});
test("pinch never sends a walking command but a single tap still does",()=>{
 const handlers={},walks=[],field={clientWidth:800,clientHeight:600,getBoundingClientRect:()=>({left:0,top:0,width:800,height:600}),classList:{toggle(){}},addEventListener:(k,fn)=>handlers[k]=fn,setPointerCapture(){}},terrain={style:{setProperty(){}},dataset:{},getBoundingClientRect:()=>({left:0,top:0,width:800,height:600})};
 const els={"#field":field,"#terrain":terrain,"#zoom-in":{},"#zoom-out":{},"#center":{}};
 createMapController({$:s=>els[s],h:()=>null,now:()=>0,getSelected:()=>"whiterun",isBlocked:()=>false,onWalk:p=>walks.push(p)});
 const event=(id,x,y)=>({pointerId:id,clientX:x,clientY:y,pointerType:"touch",button:0,target:{closest:()=>null}});
 handlers.pointerdown(event(1,300,300));handlers.pointerdown(event(2,500,300));handlers.pointermove(event(2,650,300));handlers.pointerup(event(2,650,300));handlers.pointerup(event(1,300,300));assert.equal(walks.length,0);
 handlers.pointerdown(event(3,400,300));handlers.pointerup(event(3,400,300));assert.deepEqual(walks,[{x:50,y:50}]);
});
test("cached indoor positions are deterministic and isolated from returned objects",()=>{
 const now=INTERIOR_EPOCH+12*60000;let count=0;
 for(const n of npcs.filter(n=>n.generated)){const m=npcMotion(n,now);if(!m.interior)continue;const working=m.activity===roles[n.role].work,first=roomNPC(n,m,now,working);assert.ok(validInteriorPoint(buildingById(first.building),first.position));const expected={...first.position};first.position.x=-10;assert.deepEqual(roomNPC(n,m,now,working).position,expected);count++;}
 assert.ok(count>0);
});
test("settlement employment counts indoor and outdoor working residents consistently",()=>{
 const t=INTERIOR_EPOCH+12*60000,place="whiterun",s=settlementSummary(place,t);
 const working=npcsPresent(place,t).filter(n=>{const m=npcMotion(n,t);return m.available&&!m.moving&&m.activity===roles[n.role].work;}).length;
 assert.equal(s.working,working);assert.ok(s.working>0);
});
