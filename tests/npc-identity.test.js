import test from "node:test";
import assert from "node:assert/strict";
import {npcs,npcById} from "../public/npcs.js";
import {canonicalResidents} from "../public/data/npcs/canonical.js";
import {tamrielName,nameTraditions} from "../public/data/tamriel-names.js";
import {residentAppearance} from "../public/npc-appearance.js";
import {storyCharacters} from "../public/data/story-characters.js";
import {creatorMarkup} from "../public/ui/creator.js";
test("vanilla identities retain stable slots and use their assigned race and sex",()=>{
 assert.equal(npcs.length,644);assert.equal(new Set(npcs.map(n=>n.id)).size,644);
 for(const [id,[name,race,sex]] of Object.entries(canonicalResidents)){const n=npcById(id);assert.ok(n,id);assert.equal(n.name,name);assert.equal(n.race,race);assert.equal(n.sex,sex);assert.equal(residentAppearance(n).race,race);assert.equal(residentAppearance(n).appearance.sex,sex);}
 for(const n of storyCharacters)assert.equal(npcById(n.id),n);
});
test("generated resident names are unique and race-aware; creator offers ten traditions",()=>{
 assert.equal(nameTraditions.length,10);
 for(let race=0;race<10;race++)for(let sex=0;sex<2;sex++){const name=tamrielName(race,sex,12345,7);assert.equal(name,tamrielName(race,sex,12345,7));assert.ok(name.length>=2);if(race===7)assert.ok(name.includes(sex?" гра-":" гро-"));if([3,4,6,8,9].includes(race))assert.ok(!name.includes(" "));}
 const generated=npcs.filter(n=>n.generated);assert.equal(new Set(generated.map(n=>n.name)).size,468);
 for(const n of npcs){assert.ok(Number.isInteger(n.race),n.id);assert.equal(residentAppearance(n).race,n.race);}
 assert.ok(creatorMarkup().includes('data-creator="suggest-name"'));
});
