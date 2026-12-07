import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {defaultMobilePanes,mobilePaneFor,MOBILE_QUERY} from "../public/ui/mobile-ui.js";
const html=readFileSync(new URL("../public/index.html",import.meta.url),"utf8"),css=readFileSync(new URL("../public/styles/mobile.css",import.meta.url),"utf8");
test("mobile navigation preserves all sections, and scrollable layers are outside gesture surface",()=>{
 for(const page of ["atlas","profile","inventory","skills","magic","journal"])assert.match(html,new RegExp('data-nav="'+page+'"'));
 for(const group of ["world","adventure","social"])assert.match(html,new RegExp('data-game-group="'+group+'"'));
 assert.match(html,/viewport-fit=cover/);assert.match(html,/<\/div><section id="interior-world"[^>]*><\/section>\s*<div id="layer-menu"/);
 assert.match(html,/id="map-touch-mode"/);assert.match(css,/safe-area-inset-bottom/);assert.match(css,/touch-action:pan-y/);assert.match(MOBILE_QUERY,/pointer:coarse/);
});
test("mobile detail panes preserve list access and special magic pages",()=>{
 assert.deepEqual(defaultMobilePanes(),{inventory:"list",journal:"list",magic:"list"});
 assert.equal(mobilePaneFor("inventory","item"),"detail");assert.equal(mobilePaneFor("inventory","category","detail"),"list");
 assert.equal(mobilePaneFor("journal","select"),"detail");assert.equal(mobilePaneFor("journal","tab","detail"),"list");
 for(const p of ["effects","powers","shouts","spell"])assert.equal(mobilePaneFor("magic",p),"detail");
 assert.equal(mobilePaneFor("magic","list","detail"),"list");assert.equal(mobilePaneFor("profile","detail"),"list");
});
