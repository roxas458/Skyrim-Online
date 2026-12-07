import test from "node:test";
import assert from "node:assert/strict";
import {createHero,act} from "../src/game.js";
import {shops} from "../public/settlements.js";
import {economyDay,stockKey} from "../public/economy.js";
import {developmentState} from "../public/development.js";
import {tradeSelection,marketItems,defaultTradeView,TRADE_PAGE_SIZE} from "../public/ui/market-view.js";
const t=720000,shop=shops("whiterun")[0],btn=(n,k)=>'<button data-do="'+k+'">'+n+'</button>',h=()=>createHero("Путник",0);
const args=(view,market)=>({now:()=>t,esc:String,btn,market,view,options:shops("whiterun")});
test("trade lists are paged, filtered and separated into merchant and player inventories",()=>{
 const hero=h();hero.inventory.bread=3;hero.inventory.ironArmor=1;
 const all=tradeSelection(hero,shop,"whiterun",t,null,defaultTradeView());
 assert.equal(all.visible.length,TRADE_PAGE_SIZE);assert.ok(all.pages>1);
 const filtered=tradeSelection(hero,shop,"whiterun",t,null,{mode:"buy",category:"equipment",query:"железн"});
 assert.ok(filtered.visible.length);assert.ok(filtered.visible.every(r=>r.g.category==="equipment"&&r.g.name.toLowerCase().includes("железн")));
 const own=tradeSelection(hero,shop,"whiterun",t,null,{mode:"sell",category:"all"});assert.ok(own.visible.every(r=>r.owned>0));
 const page=tradeSelection(hero,shop,"whiterun",t,null,{page:1});assert.notEqual(page.selected.g.id,all.selected.g.id);
});
test("trade preview uses authoritative price, quantity, owned reservations, merchant cash and current stock",()=>{
 const hero=h();hero.gold=10000;hero.inventory.ironArmor=1;hero.equipped.body="ironArmor";
 const market={place:"whiterun",day:economyDay(t),deltas:{},development:developmentState("whiterun")};
 const sell={mode:"sell",category:"equipment",query:"железная броня",quantity:1};
 const s=tradeSelection(hero,shop,"whiterun",t,market,sell);assert.equal(s.selected.g.id,"ironArmor");assert.equal(s.selected.free,0);assert.equal(s.selected.max,0);
 const html=marketItems(hero,shop,"whiterun",args(sell,market));assert.match(html,/data-do="sell-ironArmor" disabled/);assert.ok(html.includes("Недостаточно свободных предметов"));
 const buy={mode:"buy",category:"food",query:"хлеб",quantity:2};const b=tradeSelection(hero,shop,"whiterun",t,market,buy);
 assert.ok(b.selected);assert.ok(marketItems(hero,shop,"whiterun",args(buy,market)).includes("Купить · "+2*b.selected.price));
 assert.ok(marketItems(hero,shop,"whiterun",args(buy,market)).includes("Золото торговца"));
 market.development.merchantCash.market=0;hero.inventory.bread=2;
 assert.equal(tradeSelection(hero,shop,"whiterun",t,market,{mode:"sell",query:"хлеб"}).selected.max,0);
 assert.equal(tradeSelection(hero,shop,"whiterun",0,market,{mode:"buy",query:"хлеб"}).selected.max,0);
});
test("new TES trade markup retains shops, services, art, keyboard and both mobile panes",()=>{
 const hero=h(),market={place:"whiterun",day:economyDay(t),deltas:{},development:developmentState("whiterun")};
 const html=marketItems(hero,shop,"whiterun",args({mode:"buy",query:"хлеб",pane:"detail"},market));
 for(const marker of ['tes-inventory tes-trade','data-trade-pane="detail"','trade-category:buy:all','trade-category:sell:all','trade-select:bread','shop-local','shop-inn','market-search','trade-sort','trade-quantity','tes-model','item-art','trade-services','Септимы торговца','trade-pane:list','data-do="close"'])assert.ok(html.includes(marker),marker);
 assert.ok(!html.includes("market-entry"));
});

test("selling the final selected stack resets the quantity for the replacement item",()=>{
 const hero=h();hero.inventory.bread=5;hero.inventory.cheese=5;
 const view={mode:"sell",category:"food",selected:"bread",quantity:5};
 assert.equal(tradeSelection(hero,shop,"whiterun",t,null,view).quantity,5);
 hero.inventory.bread=0;const next=tradeSelection(hero,shop,"whiterun",t,null,view);
 assert.equal(next.selected.g.id,"cheese");assert.equal(next.quantity,1);
});
test("server refuses outdated displayed prices without inventory or gold changes",()=>{
 const hero=h();hero.gold=10000;
 const selected=tradeSelection(hero,shop,"whiterun",t,null,{mode:"buy",query:"хлеб"}).selected;
 assert.ok(selected);
 const before=hero.gold;assert.throws(()=>act(hero,{type:"buy",shop:"market",item:selected.g.id,quantity:1,expectedPrice:selected.price+1},t),/Цена изменилась/);
 assert.equal(hero.gold,before);assert.equal(hero.inventory[selected.g.id]||0,0);
 act(hero,{type:"buy",shop:"market",item:selected.g.id,quantity:1,expectedPrice:selected.price},t);
 assert.equal(hero.gold,before-selected.price);assert.equal(hero.inventory[selected.g.id],1);
 hero.favorites=[selected.g.id];const current=tradeSelection(hero,shop,"whiterun",t,null,{mode:"sell",selected:selected.g.id}).selected;
 act(hero,{type:"sell",shop:"market",item:selected.g.id,quantity:1,expectedPrice:current.price},t);assert.equal(hero.inventory[selected.g.id],0);assert.deepEqual(hero.favorites,[]);
});
test("previous-day merchant balance is not treated as the current balance",()=>{
 const hero=h();hero.inventory.bread=1;
 const market={place:"whiterun",day:economyDay(t)-1,deltas:{},development:developmentState("whiterun")};market.development.merchantCash.market=0;
 const s=tradeSelection(hero,shop,"whiterun",t,market,{mode:"sell",query:"хлеб"});assert.equal(s.cash,undefined);
});
