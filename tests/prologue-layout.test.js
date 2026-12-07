import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import vm from "node:vm";
import {initialPrologue,advancePrologue} from "../public/prologue.js";
import {prologueMarkup} from "../public/ui/prologue-view.js";
import {conversationMarkup} from "../public/ui/immersive-dialogue.js";
import {createHero} from "../src/game.js";
import {npcById} from "../public/npcs.js";
import {npcMotion} from "../public/npc-movement.js";
const app=readFileSync(new URL("../public/app.js",import.meta.url),"utf8");
const source=app.slice(app.indexOf("function shell("),app.indexOf("function close()",app.indexOf("function shell(")));
function harness(){
 const classes=new Set(),content={innerHTML:"",querySelector(selector){if(selector===".tes-trade")return this.innerHTML.includes('class="tes-inventory tes-trade"')?{}:null;assert.equal(selector,":scope > .immersive-conversation");const root=this.innerHTML.match(/<section class="([^"]+)"/);return root?.[1].split(/\s+/).includes("immersive-conversation")?{}:null;}};
 let focusCount=0;const modal={open:false,classList:{remove:(...names)=>names.forEach(n=>classes.delete(n)),toggle:(n,on)=>on?classes.add(n):classes.delete(n)},setAttribute(){},showModal(){this.open=true;},querySelector(){return {focus(){focusCount++;}}}};
 const ctx={ $:s=>s==="#modal"?modal:content,esc:String,icon:()=>"",dialog:"register",captureWindow:()=>null,enhanceWindow:()=>{},restoreWindow:()=>{} };vm.createContext(ctx);vm.runInContext(source,ctx);return {shell:ctx.shell,classes,modal,focusCount:()=>focusCount};
}
test("every prologue scene uses fullscreen dialogue even with additional class; normal dialog resets mode",()=>{
 const {shell,classes,focusCount}=harness();
 let p=initialPrologue();for(const answer of ["continue","scholar","truth","continue"]){shell("Пролог",prologueMarkup(p,String));assert.ok(classes.has("conversation-modal"));assert.ok(!classes.has("creator-modal"));p=advancePrologue(p,answer);}
 assert.equal(p.step,4);assert.equal(focusCount(),4);shell("Редактор",'<form id="account-form"></form>');assert.ok(!classes.has("conversation-modal"));
});
test("ordinary NPC conversation remains fullscreen and switching back restores regular modal",()=>{
 const {shell,classes}=harness(),h=createHero("Путник",0),n=npcById("whiterun-merchant"),t=12*60000;classes.add("creator-modal");shell(n.name,conversationMarkup(h,n,npcMotion(n,t),t,String));assert.ok(classes.has("conversation-modal"));assert.ok(!classes.has("creator-modal"));shell("Инвентарь","<p>Предметы</p>");assert.equal(classes.size,0);
});

test("trade overlay resets to ordinary dialog and never changes prologue detection",()=>{const {shell,classes}=harness();shell("Торговля",'<div id="market-results"><div class="tes-inventory tes-trade"></div></div>');assert.ok(classes.has("trade-modal"));assert.ok(!classes.has("conversation-modal"));shell("Город","<p>Город</p>");assert.equal(classes.size,0);});
