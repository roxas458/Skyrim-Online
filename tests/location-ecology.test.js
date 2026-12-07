import test from "node:test";
import assert from "node:assert/strict";
import {sites} from "../public/locations.js";
import {cities,distance,validPoint} from "../public/world.js";
import {locationEcology,siteEcology,siteHabitats,giantSites} from "../public/data/location-ecology.js";
import {species,habitats,wildlife,wildlifeEntries} from "../public/wildlife.js";
import {siteEnemyOverrides,quietSites} from "../public/data/location-encounters.js";
import {generateEnemyPopulation,enemyPopulationSnapshot,currentEnemy} from "../src/game/enemy-population.js";
import {enemyTypes,ENEMY_CYCLE} from "../public/data/enemies.js";
import {createHero} from "../src/game.js";
const t=Date.UTC(2026,11,7);
test("every atlas site has a stable ecological profile and actual local wildlife, with old identities preserved",()=>{
 assert.equal(locationEcology.length,sites.length);assert.equal(siteHabitats.length,sites.length);
 assert.equal(habitats.length,45+sites.length);assert.ok(wildlife.length>=224+sites.length*2);
 assert.equal(new Set(wildlife.map(w=>w.id)).size,wildlife.length);
 for(const p of sites){const e=siteEcology(p.id),h=siteHabitats.find(h=>h.site===p.id);assert.ok(e.detail&&e.biome);assert.deepEqual(h.members,e.members);assert.ok(e.members.every(id=>species.some(s=>s.id===id)));assert.deepEqual({x:h.x,y:h.y},{x:p.x,y:p.y});}
 assert.ok(wildlifeEntries(t).every(w=>validPoint(w.position)));
 assert.ok(siteHabitats.filter(h=>giantSites.has(h.site)).every(h=>h.kind==="herd"&&h.members.includes("mammoth")));
});
test("road-area encounters are deterministic and clear of inhabited places; the same members reach the server snapshot",()=>{
 const p=generateEnemyPopulation(t),roads=p.groups.filter(g=>g.road),protectedPlaces=[...cities,...sites.filter(p=>["village","farm","mine","mill","stronghold","dock"].includes(p.type))];
 assert.ok(roads.length>0&&roads.length<=36);assert.equal(p.roadCount,roads.length);
 for(const g of roads){assert.ok(protectedPlaces.every(q=>distance(q,g.position)>=1.3));assert.ok(g.members.length>=2&&g.members.length<=3);assert.ok(g.members.every(m=>enemyTypes[m.type]));}
 assert.ok(p.groups.every(g=>!quietSites.has(g.site)));
 for(const g of p.groups.filter(g=>siteEnemyOverrides[g.site]))assert.ok(g.members.every(m=>siteEnemyOverrides[g.site].includes(m.type)));
 const g=roads[0],h=createHero("Путник",0);h.position={...g.position};
 const snap=enemyPopulationSnapshot(h,t),local=snap.nearby.find(x=>x.site===g.site);assert.ok(local);
 assert.deepEqual(local.members[0].position,currentEnemy(local.members[0].id,t).member.position);
 assert.ok(!currentEnemy(local.members[0].id,t+ENEMY_CYCLE));
});
