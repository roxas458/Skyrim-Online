import assert from "node:assert/strict";
import {spawn} from "node:child_process";
import {once} from "node:events";
import {mkdtemp,rm} from "node:fs/promises";
import {tmpdir} from "node:os";
import {join} from "node:path";
import {pathToFileURL} from "node:url";
// Playwright is installed only in the CI workspace; not a runtime dependency.
const {chromium}=await import(pathToFileURL(process.argv[2]).href);
const dir=await mkdtemp(join(tmpdir(),"skyrim-browser-"));
let browser,server;
try{
 server=spawn(process.execPath,["src/server.js","--host","127.0.0.1","--port","0"],{env:{...process.env,GAME_DB:join(dir,"world.sqlite"),GAME_ORIGIN:"",RENDER_EXTERNAL_URL:""},stdio:["ignore","pipe","pipe"]});
 let out="",err="";
 server.stderr.on("data",b=>err+=b);
 const base=await new Promise((resolve,reject)=>{
  const timer=setTimeout(()=>reject(Error("Server start timed out: "+err)),20000);
  server.once("exit",code=>{clearTimeout(timer);reject(Error("Server exited: "+code+" "+err));});
  server.once("error",e=>{clearTimeout(timer);reject(e);});
  server.stdout.on("data",b=>{out+=b;const url=out.match(/http:\/\/127\.0\.0\.1:\d+/)?.[0];if(url){clearTimeout(timer);resolve(url);}});
 });
 browser=await chromium.launch({headless:true});
 const page=await browser.newPage({viewport:{width:1280,height:720},reducedMotion:"reduce"});
 const errors=[];page.on("pageerror",error=>errors.push(String(error)));
 await page.goto(base,{waitUntil:"domcontentloaded"});
 await page.waitForFunction(()=>document.querySelector("#title-connection")?.classList.contains("live"),{},{timeout:30000});
 assert.equal(await page.locator("#title-nav .title-option").count(),8);
 for(const [width,height] of [[1280,720],[1920,1080],[390,844],[844,390],[320,568]]){
  await page.setViewportSize({width,height});
  const result=await page.evaluate(()=>{
   const root=document.querySelector("#title-screen"),rects=[".title-crest",".title-actions",".title-brand",".title-corner"].map(s=>{const r=root.querySelector(s).getBoundingClientRect();return {x:r.x,y:r.y,right:r.right,bottom:r.bottom};});
   return {overflow:root.scrollWidth>root.clientWidth+1,rects};
  });
  assert.equal(result.overflow,false,"horizontal overflow "+width+"x"+height);
  for(let i=0;i<result.rects.length;i++)for(let j=i+1;j<result.rects.length;j++){
   const a=result.rects[i],b=result.rects[j];
   assert.ok(Math.min(a.right,b.right)-Math.max(a.x,b.x)<=1||Math.min(a.bottom,b.bottom)-Math.max(a.y,b.y)<=1,"overlap "+width+"x"+height+" "+i+" "+j);
  }
  await page.locator('#title-nav [data-do="title-credits"]').scrollIntoViewIfNeeded();
  assert.ok(await page.locator('#title-nav [data-do="title-credits"]').isVisible());
 }
 await page.setViewportSize({width:1280,height:720});
 await page.locator('#title-nav [data-do="title-new"]').focus();
 await page.keyboard.press("ArrowDown");
 assert.equal(await page.evaluate(()=>document.activeElement.dataset.do),"title-load");
 await page.keyboard.press("End");
 assert.equal(await page.evaluate(()=>document.activeElement.dataset.do),"title-credits");
 await page.keyboard.press("Home");
 assert.equal(await page.evaluate(()=>document.activeElement.dataset.do),"title-new");
 await page.locator('#title-nav [data-do="title-settings"]').click();
 await page.locator("#settings-form").waitFor();
 await page.locator('#modal [data-do="close"]').click();
 await page.locator('#title-nav [data-do="title-new"]').click();
 for(const choice of ["continue","scholar","truth","continue"]){
  const scene=page.locator("#modal.conversation-modal .prologue-scene");
  await scene.waitFor();
  const box=await page.locator("#modal").boundingBox();
  assert.ok(box.width>=1260&&box.height>=700,"prologue fullscreen");
  await scene.locator('[data-do="prologue-choice:'+choice+'"]').click();
 }
 await page.locator("#account-form .creator-stage").waitFor();
 assert.equal(await page.locator("#modal.conversation-modal").count(),0);
 assert.deepEqual(errors,[]);
 console.log("Browser smoke passed: 5 viewport sizes, keyboard, settings, all prologue scenes, character creator.");
 // Real touch context (separate browser cookies and temporary DB, never the deployed server).
 const mobile=await browser.newContext({viewport:{width:390,height:844},isMobile:true,hasTouch:true,deviceScaleFactor:3,reducedMotion:"reduce"});
 const touch=await mobile.newPage();const mobileErrors=[];touch.on("pageerror",error=>mobileErrors.push(String(error)));
 await touch.goto(base,{waitUntil:"domcontentloaded"});
 await touch.waitForFunction(()=>document.querySelector("#title-connection")?.classList.contains("live"),{},{timeout:30000});
 await touch.locator('#title-nav [data-do="title-new"]').tap();
 for(const choice of ["continue","scholar","truth","continue"]){
  const scene=touch.locator("#modal.conversation-modal .prologue-scene");await scene.waitFor();
  await scene.locator('[data-do="prologue-choice:'+choice+'"]').tap();
 }
 await touch.locator("#account-form .creator-stage").waitFor();
 await touch.locator('[data-creator-tab="name"]').tap();
 await touch.locator('#account-form input[name="name"]').fill("Мобильный Герой");
 await touch.locator('#account-form input[name="password"]').fill("mobile-test-password");
 await touch.locator("#creator-finish").tap();
 await touch.locator("#title-screen").waitFor({state:"hidden",timeout:30000});
 if(await touch.locator("#modal").isVisible())await touch.locator('#modal [data-do="close"]').tap();
 const nav=touch.locator("#game-nav");
 async function openPage(name){await nav.locator('[data-nav="'+name+'"]').tap();}
 async function verifyPane(name,itemSelector,detailSelector){
  await openPage(name);
  await touch.locator("#other .mobile-pane-switch").waitFor();
  assert.equal(await touch.locator("#other").getAttribute("data-mobile-pane"),"list");
  assert.ok(await touch.locator(itemSelector).first().isVisible(),name+" list");
  await touch.locator(itemSelector).first().tap();
  assert.equal(await touch.locator("#other").getAttribute("data-mobile-pane"),"detail");
  assert.ok(await touch.locator(detailSelector).isVisible(),name+" detail");
  await touch.locator('#other [data-mobile-pane-choice="list"]').tap();
  assert.equal(await touch.locator("#other").getAttribute("data-mobile-pane"),"list");
 }
 for(const [width,height] of [[390,844],[844,390],[320,568]]){
  await touch.setViewportSize({width,height});
  await openPage("atlas");
  const rects=await touch.evaluate(()=>{const b=document.querySelector("#game-bar").getBoundingClientRect(),n=document.querySelector("#game-nav").getBoundingClientRect(),a=document.querySelector("#atlas").getBoundingClientRect();return {barBottom:b.bottom,navTop:n.top,navBottom:n.bottom,atlasTop:a.top,atlasBottom:a.bottom,viewHeight:innerHeight,overflow:document.documentElement.scrollWidth>innerWidth+1};});
  assert.equal(rects.overflow,false);assert.ok(rects.atlasTop>=rects.barBottom-1);assert.ok(rects.atlasBottom<=rects.navTop+1);assert.ok(rects.navBottom<=rects.viewHeight+1);
  for(const name of ["atlas","profile","inventory","skills","magic","journal"])assert.ok(await nav.locator('[data-nav="'+name+'"]').isVisible(),name);
  await touch.locator("#layers").tap();
  await touch.locator("#layer-menu").waitFor();
  assert.equal(await touch.locator("#layer-menu").evaluate(el=>el.closest("#field")===null),true);
  await touch.locator("#site-filter").selectOption("village");
  await touch.locator("#close-layers").tap();
  await touch.locator("#map-touch-mode").tap();assert.equal(await touch.locator("#map-touch-mode").getAttribute("aria-pressed"),"true");
  await touch.locator("#map-touch-mode").tap();assert.equal(await touch.locator("#map-touch-mode").getAttribute("aria-pressed"),"false");
  await verifyPane("inventory","#other [data-inv-item]","#other .tes-preview");
  await verifyPane("magic",'#other [data-do^="magic-select:"]',"#other .magic-detail");
  await verifyPane("journal",'#other [data-do^="journal-select:"]',"#other .journal-right");
  await openPage("profile");assert.ok(await touch.locator("#other").isVisible());
  await openPage("skills");assert.ok(await touch.locator(".skill-studio").isVisible());
  await nav.locator('[data-game-group="world"]').tap();await touch.locator("#game-group-world").waitFor();await touch.locator("#game-group-world [data-game-close]").tap();
 }
 // Actual application dispatch, using the existing city menu action from a temporary test trigger.
 await openPage("atlas");
 await touch.evaluate(()=>{const b=document.createElement("button");b.dataset.do="city";document.body.append(b);b.click();b.remove();});
 await touch.locator('#modal [data-do="market"]').waitFor();await touch.locator('#modal [data-do="market"]').tap();
 for(const [width,height] of [[390,844],[844,390],[320,568],[1280,720]]){
  await touch.setViewportSize({width,height});
  const trade=touch.locator("#modal.trade-modal .tes-trade");await trade.waitFor();
  await touch.waitForFunction(()=>{const r=document.querySelector("#modal").getBoundingClientRect();return r.width>=innerWidth-2&&r.height>=innerHeight-2;},{},{timeout:5000});
  const r=await touch.locator("#modal").boundingBox();assert.ok(r.width>=width-2&&r.height>=height-2,"trade fullscreen "+width+"x"+height+" actual "+JSON.stringify(r));
  const overflow=await trade.evaluate(el=>el.scrollWidth>el.clientWidth+1);assert.equal(overflow,false,"trade overflow "+width+"x"+height);
  if(await trade.locator('[data-do="trade-pane:list"]').isVisible())await trade.locator('[data-do="trade-pane:list"]').tap();
  await trade.locator('[data-do="trade-category:buy:all"]').tap();
  await trade.locator("#market-search").fill("хлеб");
  await trade.locator('[data-do="trade-select:bread"]').tap();
  assert.ok(await trade.locator(".trade-preview").isVisible());assert.match(await trade.locator(".tes-description h2").textContent(),/хлеб/i);
  await trade.locator("#trade-quantity").selectOption("2");
  assert.equal(await trade.locator("#trade-quantity").inputValue(),"2");
  if(await trade.locator('[data-do="trade-pane:list"]').isVisible())await trade.locator('[data-do="trade-pane:list"]').tap();
  await trade.locator('[data-do="trade-category:sell:all"]').tap();
  assert.ok(await trade.locator(".trade-count").isVisible());assert.match(await trade.locator(".trade-count").textContent(),/Продать/);
 }
 await touch.locator('#modal.trade-modal .trade-footer [data-do="close"]').tap();
 assert.equal(await touch.locator("#modal").isVisible(),false);
 assert.deepEqual(mobileErrors,[]);
 await mobile.close();
 console.log("Mobile browser smoke passed: touch onboarding, map controls, all primary sections, pane navigation and 3 viewport sizes.");
}finally{
 if(browser)await browser.close();
 if(server&&server.exitCode===null&&server.signalCode===null){const exited=once(server,"exit");server.kill();await exited;}
 await rm(dir,{recursive:true,force:true});
}
