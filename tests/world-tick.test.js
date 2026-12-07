import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { runInNewContext } from "node:vm";

const source = readFileSync(new URL("../public/app.js", import.meta.url), "utf8");
const start = source.indexOf("function tick() {");
const end = source.indexOf("\nfunction drawPlayers()", start);
assert.ok(start >= 0 && end > start);
const tick = source.slice(start, end);

function runTick(road, justice, hidden=false) {
  const elements = {"[data-road-until]": road, "[data-justice-until]": justice};
  let vitals = 0;
  runInNewContext(tick + "\ntick();", {
    $: selector => elements[selector]?.[0] ?? null,
    $$: selector => elements[selector] ?? [],
    now: () => 1000,
    durationText: ms => String(ms),
    renderVitals: () => { vitals++; },
    document:{hidden}, crossOpen: false, page: "atlas", h: () => null,
  });
  assert.equal(vitals, hidden?0:1);
}
test("world tick works without countdown elements", () => runTick([], []));
test("world tick updates every road and justice countdown", () => {
  const road = [{dataset:{roadUntil:"3500"}}, {dataset:{roadUntil:"500"}}];
  const justice = [{dataset:{justiceUntil:"6000"}}, {dataset:{justiceUntil:"9000"}}];
  runTick(road, justice);
  assert.deepEqual(road.map(x => x.textContent), [3,0]);
  assert.deepEqual(justice.map(x => x.textContent), ["5000","8000"]);
});

test("hidden tab skips visual countdowns; visible tab resumes",()=>{const road=[{dataset:{roadUntil:"3500"}}],justice=[{dataset:{justiceUntil:"6000"}}];runTick(road,justice,true);assert.equal(road[0].textContent,undefined);assert.equal(justice[0].textContent,undefined);runTick(road,justice);assert.equal(road[0].textContent,3);assert.equal(justice[0].textContent,"5000");});
