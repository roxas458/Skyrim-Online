import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {titleMenuIndex,titleConnectionText} from "../public/title.js";
const html=readFileSync(new URL("../public/index.html",import.meta.url),"utf8"),css=readFileSync(new URL("../public/styles/title.css",import.meta.url),"utf8");
test("title retains all actions and lays out interactive regions in a scrollable grid",()=>{
 const menu=html.slice(html.indexOf('<section id="title-screen"'),html.indexOf('<dialog id="modal"'));
 for(const action of ["title-continue","title-new","title-load","title-network","title-settings","release-info","title-credits","title-logout","title-fullscreen","title-retry"])assert.equal(menu.split('data-do="'+action+'"').length,2,action);
 assert.match(menu,/class="title-layout"/);assert.match(css,/\.title-layout\{[^}]*display:grid/);assert.match(css,/#title-screen\{[^}]*overflow-y:auto/);
 for(const cls of ["title-actions","title-brand","title-corner","title-crest"])assert.doesNotMatch(css,new RegExp("\\."+cls+"\\{[^}]*position:absolute"));
});
test("title keyboard navigation wraps, starts correctly and handles empty lists",()=>{
 assert.equal(titleMenuIndex(0,0,"ArrowDown"),-1);assert.equal(titleMenuIndex(8,-1,"ArrowDown"),0);assert.equal(titleMenuIndex(8,-1,"ArrowUp"),7);assert.equal(titleMenuIndex(8,7,"ArrowDown"),0);assert.equal(titleMenuIndex(8,0,"ArrowUp"),7);assert.equal(titleMenuIndex(8,2,"Home"),0);assert.equal(titleMenuIndex(8,2,"End"),7);
});
test("connection failure does not masquerade as an empty saved account",()=>{
 assert.match(titleConnectionText(false,false,false,null).session,/Проверка/);
 const offline=titleConnectionText(false,false,true,null);assert.equal(offline.retry,true);assert.match(offline.session,/недоступен/);assert.equal(offline.canContinue,false);
 const ready=titleConnectionText(true,true,false,{name:"Герой",level:3});assert.equal(ready.canContinue,true);assert.match(ready.session,/Герой.*3/);assert.equal(ready.retry,false);
});
