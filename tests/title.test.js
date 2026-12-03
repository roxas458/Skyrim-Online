import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {GAME_VERSION,normalizeSettings,loadSettings,saveSettings,DEFAULT_SETTINGS} from "../public/title.js";
test("title version matches package",()=>assert.equal(GAME_VERSION,JSON.parse(readFileSync(new URL("../package.json",import.meta.url),"utf8")).version));
test("settings normalize invalid and out-of-range values",()=>{assert.deepEqual(normalizeSettings(null),DEFAULT_SETTINGS);assert.deepEqual(normalizeSettings({fog:false,labels:"yes",routes:true,brightness:300}),{fog:false,labels:true,holdBorders:true,routes:true,npcMarkers:true,caravanMarkers:true,subtitles:true,npcVoices:false,interactionRadius:true,brightness:130});});
test("preferences persist and handle storage errors",()=>{let data=null;const storage={getItem:()=>data,setItem:(k,v)=>{data=v;}};assert.deepEqual(loadSettings(storage),DEFAULT_SETTINGS);const saved=saveSettings(storage,{fog:false,labels:false,routes:true,npcMarkers:false,caravanMarkers:false,subtitles:false,npcVoices:true,interactionRadius:false,brightness:85});assert.deepEqual(loadSettings(storage),saved);assert.deepEqual(loadSettings({getItem(){throw Error("blocked");}}),DEFAULT_SETTINGS);});
