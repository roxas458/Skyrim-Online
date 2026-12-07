import test from "node:test";
import assert from "node:assert/strict";
import {request} from "../public/net/client.js";
test("API failures with null JSON are reported as server errors and requests have a deadline",async()=>{
 const original=globalThis.fetch;
 try{globalThis.fetch=async(path,options)=>{assert.equal(path,"/api/world");assert.ok(options.signal instanceof AbortSignal);return new Response("null",{status:503});};await assert.rejects(request("world"),e=>e.status===503&&e.message==="Ошибка сервера.");
 globalThis.fetch=async()=>{throw new TypeError("fetch failed");};await assert.rejects(request("world"),/Нет связи/);
 }finally{globalThis.fetch=original;}
});
