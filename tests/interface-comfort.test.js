import test from "node:test";
import assert from "node:assert/strict";
import {listWindow,matchesSearch,filterItems,filterQuests} from "../public/ui/list-tools.js";
import {createHero,act} from "../src/game.js";
import {inventoryView} from "../public/ui/inventory-view.js";
import {journalMarkup,journalSelection,defaultJournalState} from "../public/ui/journal-view.js";
import {inventoryItems,itemWeight} from "../public/inventory.js";
const t=720000,btn=(n,k)=>n+":"+k;
test("all rows remain reachable on pages, including last page, reset and Cyrillic search",()=>{
 const rows=Array.from({length:54},(_,i)=>"Поселение "+(i+1));const traversed=[];
 for(let i=0;i<7;i++)traversed.push(...listWindow(rows,"",i,8).visible);
 assert.deepEqual(traversed,rows);assert.equal(listWindow(rows,"",99,8).page,6);
 assert.deepEqual(listWindow(rows,"поселение 54",6,8).visible,["Поселение 54"]);
 assert.equal(listWindow(rows,"missing",4,8).pages,1);assert.ok(matchesSearch("Чёрный Брод","брод черный"));
});
test("inventory search and sorting do not mutate inventory and keep actual actions",()=>{
 const h=createHero("Путник",0);h.inventory={bread:3,iron:2,book:1};
 const items=inventoryItems(h,"all"),before=JSON.stringify(h.inventory);
 assert.equal(filterItems(items,h.inventory,"","quantity",itemWeight)[0].id,"bread");
 const {html,selected}=inventoryView(h,{now:()=>t,inventoryCategory:"all",inventorySelected:"iron",inventoryQuery:"хлеб",inventorySort:"value",esc:String,numberText:String,attrNames:{}});
 assert.equal(selected,"bread");assert.ok(html.includes('id="inventory-search"'));assert.ok(html.includes('data-do="consume-bread"'));assert.ok(!html.includes('data-inv-item="iron"'));assert.equal(JSON.stringify(h.inventory),before);
});
test("journal filters combine search, category and status without losing completed history",()=>{
 const h=createHero("Путник",0);act(h,{type:"accept"},t);
 const state=defaultJournalState();state.query="письмо";state.status="active";assert.ok(journalSelection(h,t,state).entries.some(q=>q.id==="main:whiterun"));
 state.query="нет совпадения";assert.equal(journalSelection(h,t,state).selected,null);
 const html=journalMarkup({hero:h,time:t,state,esc:String,btn});assert.ok(html.includes('id="journal-search"'));assert.ok(html.includes('id="journal-status-filter"'));
 const entries=[{title:"Готово",status:"done",category:"story"},{title:"Начато",status:"active",category:"main"},{title:"Истекло",status:"expired",category:"event"}];
 assert.equal(filterQuests(entries,{status:"closed"}).length,2);assert.equal(filterQuests(entries,{}).length,3);
});
