import test from "node:test";
import assert from "node:assert/strict";
import {spawn} from "node:child_process";
import {once} from "node:events";
import {mkdtemp,rm} from "node:fs/promises";
import {tmpdir} from "node:os";
import {join} from "node:path";
import {fileURLToPath} from "node:url";
import WebSocket from "ws";
import {releaseManifest} from "../public/release.js";
const root=fileURLToPath(new URL("../",import.meta.url));
async function start(db,externalURL=""){
 const child=spawn(process.execPath,["src/server.js","--host","127.0.0.1","--port","0"],{cwd:root,env:{...process.env,GAME_DB:db,GAME_ORIGIN:"",RENDER_EXTERNAL_URL:externalURL},stdio:["ignore","pipe","pipe"]});
 let stdout="",stderr="";
 child.stderr.on("data",b=>stderr+=b);
 try{
 const base=await new Promise((resolve,reject)=>{
  const timer=setTimeout(()=>reject(Error("Server startup timeout: "+stderr)),12000);
  const done=fn=>v=>{clearTimeout(timer);fn(v);};
  child.once("error",done(reject));child.once("exit",done(code=>reject(Error("Server exited "+code+": "+stderr))));
  child.stdout.on("data",b=>{stdout+=b;const m=stdout.match(/http:\/\/127\.0\.0\.1:(\d+)/);if(m)done(resolve)(m[0]);});
 });
 return {base,child};
 }catch(e){child.kill();throw e;}
}
async function stop(server){if(!server||server.child.exitCode!==null||server.child.signalCode!==null)return;const exited=once(server.child,"exit");server.child.kill();await exited;}
async function call(base,path,cookie="",body){
 const r=await fetch(base+"/api/"+path,{headers:{cookie,"content-type":"application/json"},...(body===undefined?{}:{method:"POST",body:JSON.stringify(body)}),signal:AbortSignal.timeout(10000)});
 const data=await r.json();assert.equal(r.status,200,JSON.stringify(data));return {data,cookie:r.headers.get("set-cookie")?.split(";")[0]};
}
async function socketSnapshot(base,cookie,origin=base){
 const ws=new WebSocket(base.replace("http:","ws:")+"/api/live",{headers:{cookie,origin}});
 try{return await new Promise((resolve,reject)=>{
  const timer=setTimeout(()=>reject(Error("WebSocket snapshot timeout")),10000);
  ws.once("message",raw=>{clearTimeout(timer);try{resolve(JSON.parse(raw.toString()));}catch(e){reject(e);}});
  ws.once("error",e=>{clearTimeout(timer);reject(e);});
 });}finally{ws.terminate();}
}
test("real HTTP and WebSocket server persists two-player party across restart",{timeout:45000},async()=>{
 const dir=await mkdtemp(join(tmpdir(),"skyrim-alpha-")),db=join(dir,"world.sqlite");let server;
 try{
  server=await start(db);let base=server.base;
  const html=await fetch(base,{signal:AbortSignal.timeout(10000)});assert.equal(html.status,200);assert.ok((await html.text()).includes(releaseManifest.version));
  assert.deepEqual((await call(base,"version")).data,releaseManifest);
  const a=(await call(base,"register","",{name:"Альва",race:0,password:"alpha-test-password-a"})).cookie;
  const b=(await call(base,"register","",{name:"Бренна",race:1,password:"alpha-test-password-b"})).cookie;
  const as=(await call(base,"world",a)).data,bs=(await call(base,"world",b)).data;
  assert.equal(as.hero.name,"Альва");assert.equal(bs.hero.name,"Бренна");
  await call(base,"coop",a,{type:"party-create"});await call(base,"coop",a,{type:"party-invite",target:bs.coop.me});
  const invitation=(await call(base,"world",b)).data.coop.invites[0];await call(base,"coop",b,{type:"invite-accept",id:invitation.id});
  await call(base,"coop",a,{type:"rally-set",place:"whiterun"});
  const live=await socketSnapshot(base,b);assert.equal(live.coop.party.members.length,2);assert.equal(live.coop.party.rally.place,"whiterun");
  const anonymous=(await call(base,"world")).data;assert.equal(anonymous.coop,null);assert.equal(anonymous.hero,null);
  await stop(server);server=await start(db);base=server.base;
  const restored=(await call(base,"world",a)).data;assert.equal(restored.hero.name,"Альва");assert.equal(restored.coop.party.id,live.coop.party.id);assert.equal(restored.coop.party.members.length,2);assert.equal(restored.coop.party.rally.place,"whiterun");
 }finally{await stop(server);await rm(dir,{recursive:true,force:true});}
});

test("Render HTTPS origin works behind local HTTP transport",{timeout:45000},async()=>{
 const dir=await mkdtemp(join(tmpdir(),"skyrim-render-")),db=join(dir,"world.sqlite"),origin="https://skyrim-online.example";let server;
 try{
  server=await start(db,origin);const base=server.base;
  const body=JSON.stringify({name:"Рунар",race:0,password:"render-test-password"});
  const registered=await fetch(base+"/api/register",{method:"POST",headers:{"content-type":"application/json",origin},body,signal:AbortSignal.timeout(10000)});
  assert.equal(registered.status,200);const setCookie=registered.headers.get("set-cookie");assert.match(setCookie,/; Secure/);
  const cookie=setCookie.split(";")[0];const live=await socketSnapshot(base,cookie,origin);assert.equal(live.hero.name,"Рунар");
  const rejected=await fetch(base+"/api/register",{method:"POST",headers:{"content-type":"application/json",origin:"https://other.example"},body,signal:AbortSignal.timeout(10000)});assert.equal(rejected.status,403);
 }finally{await stop(server);await rm(dir,{recursive:true,force:true});}
});
