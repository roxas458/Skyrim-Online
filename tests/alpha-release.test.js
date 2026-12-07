import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {releaseManifest} from "../public/release.js";
import {releaseMarkup} from "../public/ui/release-view.js";
import {GAME_VERSION,GAME_STAGE} from "../public/title.js";
import {goods,cities,location} from "../public/world.js";
import {sites} from "../public/locations.js";
import {npcs,npcById} from "../public/npcs.js";
import {settlementIds} from "../public/development.js";
import {storyQuests} from "../public/story-quests.js";
import {loreById} from "../public/books.js";
const read=p=>readFileSync(new URL("../"+p,import.meta.url),"utf8");
test("Alpha II version matches package, lock, title, and release manifest",()=>{
 const pkg=JSON.parse(read("package.json")),lock=JSON.parse(read("package-lock.json"));
 assert.match(GAME_VERSION,/^0\.(?:3[0-9]|[4-9][0-9])\.\d+$/);assert.equal(pkg.version,GAME_VERSION);assert.equal(lock.version,GAME_VERSION);assert.equal(lock.packages[""].version,GAME_VERSION);
 assert.equal(releaseManifest.version,GAME_VERSION);assert.equal(releaseManifest.stage,GAME_STAGE);assert.ok(read("public/index.html").includes('id="title-version">'+GAME_VERSION));assert.ok(releaseMarkup(String,(n,k)=>n+":"+k).includes(GAME_STAGE));
});
test("Alpha II content references are unique and resolve across world, NPC, settlement and story systems",()=>{
 for(const rows of [goods,[...cities,...sites],npcs,storyQuests])assert.equal(new Set(rows.map(r=>r.id)).size,rows.length);
 for(const n of npcs)assert.ok(location(n.place),n.id);
 for(const id of settlementIds)assert.ok(location(id),id);
 for(const quest of storyQuests)for(const step of [quest.first,...quest.branches.map(b=>b.stage),quest.last].filter(Boolean)){
  assert.ok(npcById(step.npc),quest.id+":"+step.npc);
  if(step.kind==="book")assert.ok(loreById(step.target)?.pages.length>=step.count,quest.id);
 }
 assert.equal(releaseManifest.counts.items,goods.length);assert.equal(releaseManifest.counts.npcs,npcs.length);assert.equal(releaseManifest.counts.settlements,settlementIds.length);
});
