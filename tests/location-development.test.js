import test from "node:test";import assert from "node:assert/strict";
import {developedLocations,inhabitedLocations,localRooms,localProfile,localResidents} from "../public/location-development.js";
import {npcs,npcsAt,npcTask,memoryFor,npcById} from "../public/npcs.js";
import {npcMotion} from "../public/npc-movement.js";
import {householdFor} from "../public/households.js";
import {buildingsAt,buildingById,objectsFor,entryPoint,objectApproach,interiorPath,INTERIOR_EPOCH} from "../public/interiors.js";
import {shelfTitles} from "../public/books.js";
import {loreById} from "../public/books.js";
import {currentLocation,location,pointOf,validPoint} from "../public/world.js";
import {createHero,act} from "../src/game.js";
import {questEntries} from "../public/quest-journal.js";
import {locationDevelopmentMarkup} from "../public/ui/location-development-view.js";
const t=INTERIOR_EPOCH+12*60000+59000;
function at(h,id){h.position=pointOf(location(id));h.interior=null;h.journey=null;}
test("all expansion sites have profiles, 45 inhabited locations and 233 room anchors",()=>{assert.equal(developedLocations.length,304);assert.equal(inhabitedLocations.length,45);assert.equal(localRooms.length,233);assert.equal(localResidents.length,216);assert.equal(npcs.length,624);for(const p of developedLocations){assert.ok(p.story);assert.equal(npcsAt(p.id).length,p.roles?.length||0);assert.equal(buildingsAt(p.id).length,p.room?1:0);if(p.roles)for(const n of npcsAt(p.id)){assert.ok(npcTask(n));assert.equal(householdFor(n.id).members.length,4);assert.ok(validPoint(npcMotion(n,t).position));}}});
test("new rooms have reachable objects and valid existing shelf books",()=>{for(const p of localRooms){const b=buildingsAt(p.id)[0];assert.deepEqual(b.door,pointOf(location(p.id)));assert.ok(shelfTitles(b).length>0);assert.ok(shelfTitles(b).every(id=>loreById(id)));for(const o of objectsFor(b)){const target=objectApproach(b,o,entryPoint());assert.ok(target,b.id+" "+o.id);assert.ok(interiorPath(b,entryPoint(),target),b.id+" "+o.id);}}});
test("local records require the actual room and object proximity and reward once",()=>{let h=createHero("Путник",0);assert.throws(()=>act(h,{type:"site-record"},t));at(h,"pelagia");const b=buildingById("pelagia-hall");assert.equal(currentLocation(h).id,"pelagia");act(h,{type:"interior-enter",building:b.id},t);assert.throws(()=>act(h,{type:"site-record"},t));const o=objectsFor(b).find(o=>o.id==="local-record");h.interior.position=objectApproach(b,o,entryPoint());act(h,{type:"site-record"},t);assert.equal(h.xp,4);h=JSON.parse(JSON.stringify(h));act(h,{type:"site-record"},t);assert.equal(h.xp,4);assert.ok(questEntries(h,t).some(q=>q.id==="misc:local-records"));assert.ok(locationDevelopmentMarkup(h,localProfile("pelagia"),t,String,(n,k)=>n+":"+k).includes(localProfile("pelagia").story));});
test("new locals can talk and complete a real delivery only near their current location",()=>{const h=createHero("Путник",0),n=npcById("pelagia-local-1"),m=npcMotion(n,t),task=npcTask(n);assert.throws(()=>act(h,{type:"npc-talk",npc:n.id,topic:"greeting"},t));at(h,n.place);h.position={...m.position};if(m.interior)h.interior={building:m.interior.building,position:{...m.interior.position},move:null};act(h,{type:"npc-talk",npc:n.id,topic:"greeting"},t);act(h,{type:"npc-accept",npc:n.id},t);h.inventory[task.item]=task.quantity;act(h,{type:"npc-deliver",npc:n.id},t);assert.equal(memoryFor(h,n.id).task,"done");assert.throws(()=>act(h,{type:"npc-deliver",npc:n.id},t));});
