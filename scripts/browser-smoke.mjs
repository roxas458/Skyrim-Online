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
}finally{
 if(browser)await browser.close();
 if(server&&server.exitCode===null&&server.signalCode===null){const exited=once(server,"exit");server.kill();await exited;}
 await rm(dir,{recursive:true,force:true});
}
