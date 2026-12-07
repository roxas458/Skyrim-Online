import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
const read=path=>readFileSync(new URL("../"+path,import.meta.url),"utf8");
const html=read("public/index.html"),app=read("public/app.js"),css=read("public/styles/navigation.css");
test("primary navigation, grouped features, and system actions remain reachable",()=>{
 const nav=html.match(/<nav id="game-nav"[\s\S]*?<\/nav>/)[0];
 assert.deepEqual([...nav.matchAll(/data-nav="([^"]+)"/g)].map(m=>m[1]),["atlas","profile","inventory","skills","magic","journal"]);
 for(const key of ["world","adventure","social"]){assert.ok(nav.includes('aria-controls="game-group-'+key+'"'));assert.ok(html.includes('data-game-panel="'+key+'"'));}
 const dir=html.slice(html.indexOf('id="game-directory"'),html.indexOf('<div hidden><span id="emblem"'));
 for(const action of ["world-directory","location-development","world-simulation","world-events","road-encounters","wildlife","housing-directory","caravan-directory","story-directory","dungeon-directory","enemy-directory","combat","craft-directory","lore-library","guild-directory","justice-directory","coop-directory","chat","followers-directory","overheard-log"])assert.ok(dir.includes('data-do="'+action+'"'),action);
 const system=html.match(/<nav aria-label="Системное меню">[\s\S]*?<\/nav>/)[0];
 assert.deepEqual([...system.matchAll(/data-do="([^"]+)"/g)].map(m=>m[1]),["game-menu","title-settings","survival","title-return"]);
 assert.equal([...html.matchAll(/id="menu-toggle"/g)].length,1);
});
test("navigation stylesheet and group handlers are wired",()=>{
 assert.ok(read("public/style.css").includes("/styles/navigation.css"));
 assert.ok(app.includes("function setDirectory("));assert.ok(app.includes("b.dataset.gameGroup"));assert.ok(app.includes("data-game-close"));assert.ok(app.includes("if(directoryOpen){setDirectory(null,true);"));
 assert.ok(css.includes("@media(max-width:740px)"));assert.ok(css.includes("#other{top:var(--game-bar-height)}"));
});
