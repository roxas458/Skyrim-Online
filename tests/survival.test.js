import test from "node:test";import assert from "node:assert/strict";
import {createHero,act} from "../src/game.js";
import {survivalAt,survivalEnabled,survivalCanSprint,survivalRecovery} from "../public/survival.js";
import {survivalDialog} from "../public/ui/survival-view.js";
const t=720000;
test("old heroes stay in normal mode, optional survival state persists",()=>{
 const h=createHero("Путник",0);assert.equal(survivalEnabled(h),false);
 act(h,{type:"survival-mode",enabled:true},t);assert.ok(survivalEnabled(h));
 assert.ok(survivalAt(h,t+60000).hunger>0);assert.equal(survivalAt(h,t+600000).hunger,survivalAt(h,t+360000).hunger);
 assert.ok(survivalEnabled(JSON.parse(JSON.stringify(h))));act(h,{type:"survival-mode",enabled:false},t+1000);assert.equal(survivalEnabled(h),false);
});
test("food works at full vitals and changes only game needs",()=>{
 const h=createHero("Путник",0);act(h,{type:"survival-mode",enabled:true},t);h.inventory.bread=1;
 act(h,{type:"consume",item:"bread"},t+60000);assert.equal(h.inventory.bread,0);assert.equal(h.survival.hunger,0);
});
test("camp and inn restore needs, sprint restrictions enforced",()=>{
 const h=createHero("Путник",0);act(h,{type:"survival-mode",enabled:true},t);h.survival.fatigue=90;h.survival.cold=90;
 assert.equal(survivalCanSprint(h,t),false);assert.equal(survivalRecovery(h,t).magicka,.5);
 assert.throws(()=>act(h,{type:"camp-rest"},t),/дорожный набор/);h.inventory.supply=1;
 act(h,{type:"camp-rest"},t);assert.equal(h.survival.cold,0);assert.equal(h.survival.fatigue,45);
 act(h,{type:"rest"},t+60001);assert.equal(h.survival.fatigue,0);assert.equal(h.survival.cold,0);
 act(h,{type:"travel",to:"riften"},t+60002);h.survival.hunger=90;assert.throws(()=>act(h,{type:"sprint"},t+61000),/восстановить/);
});
test("survival interface renders optional mode and supply actions",()=>{
 const h=createHero("Путник",0);let html="";const ctx={now:()=>t,esc:String,btn:(label,key)=>label+":"+key,shell:(title,body)=>{html=title+body;}};
 survivalDialog(h,ctx);assert.ok(html.includes("survival-toggle"));act(h,{type:"survival-mode",enabled:true},t);h.inventory.bread=1;survivalDialog(h,ctx);assert.ok(html.includes("survival-food:bread"));assert.ok(html.includes("survival-camp"));
});
