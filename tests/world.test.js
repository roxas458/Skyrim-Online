import test from "node:test";
import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import { mkdtemp, rm } from "node:fs/promises";
import { once } from "node:events";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { WebSocket } from "ws";
import { act, createHero } from "../src/game.js";
import { cities, races, cityContract, holdReputation, reputationTitle, worldPosition, basePosition, nearbyCity } from "../public/world.js";

test("Все десять народов проходят цепочку девяти городов с единственной наградой за доставку", () => {
  for (let race = 0; race < races.length; race++) {
    const hero = createHero("Путник", race);
    let time = 100000;
    while (hero.completed.length < cities.length) {
      const quest = cities.find((c) => c.id === hero.place);
      act(hero, { type: "accept" }, time);
      assert.throws(() => act(hero, { type: "deliver" }, time));
      act(hero, { type: "travel", to: quest.to }, time);
      assert.throws(() => act(hero, { type: "deliver" }, time));
      time = hero.journey.end + 1;
      act(hero, { type: "deliver" }, time);
      assert.throws(() => act(hero, { type: "deliver" }, time));
    }
    assert.equal(hero.visited.length, 9);
    assert.ok(hero.gold >= 250);
  }
});
test("Торговля и сбор проверяют деньги, инвентарь и время на сервере", () => {
  const hero = createHero("Картограф", 5),
    t = 50000;
  assert.throws(() => act(hero, { type: "sell", item: "herb" }, t));
  act(hero, { type: "gather" }, t);
  assert.equal(hero.inventory.herb, 2);
  assert.throws(() => act(hero, { type: "gather" }, t + 10));
  act(hero, { type: "sell", item: "herb" }, t);
  assert.equal(hero.inventory.herb, 1);
  while (hero.gold >= 15) act(hero, { type: "buy", item: "hide" }, t);
  hero.gold = 0;
  assert.throws(() => act(hero, { type: "buy", item: "hide" }, t));
});
async function launch(dir) {
  const child = spawn(process.execPath, ["src/server.js", "--port", "0"], {
    env: { ...process.env, GAME_DB: join(dir, "world.sqlite") },
    stdio: ["ignore", "pipe", "pipe"],
  });
  let error = "";
  child.stderr.on("data", (v) => (error += v));
  const url = await new Promise((ok, fail) => {
    child.stdout.on("data", (s) => {
      const m = String(s).match(/http:\/\/127\.0\.0\.1:\d+/);
      if (m) ok(m[0]);
    });
    child.once("exit", () => fail(Error(error)));
  });
  return {
    url,
    stop: async () => {
      if (child.exitCode !== null) return;
      const done = once(child, "exit");
      child.kill();
      await done;
    },
  };
}
test(
  "Два аккаунта видят друг друга и реплику через WebSocket. После перезапуска сохраняется герой",
  { timeout: 25000 },
  async (t) => {
    const dir = await mkdtemp(join(tmpdir(), "skyrim-test-"));
    let server = await launch(dir);
    const sockets = [];
    t.after(async () => {
      for (const socket of sockets) socket.terminate();
      await server.stop();
      await rm(dir, { recursive: true, force: true });
    });
    const send = (path, data, cookie = "") =>
      fetch(server.url + "/api/" + path, {
        method: "POST",
        headers: { "content-type": "application/json", cookie },
        body: JSON.stringify(data),
      });
    const credentials = (name) => ({
      name,
      password: "local-test-phrase",
      race: 1,
    });
    async function register(name) {
      const res = await send("register", credentials(name));
      assert.equal(res.status, 200);
      return res.headers.get("set-cookie").split(";")[0];
    }
    const a = await register("Эрина"),
      b = await register("Торин");
    assert.equal((await send("register", credentials("Эрина"))).status, 409);
    assert.equal((await send("action", { type: "accept" })).status, 401);
    assert.equal((await send("action", { type: "accept" }, a)).status, 200);
    assert.equal((await send("action", { type: "deliver" }, a)).status, 409);
    const socket = new WebSocket(
      server.url.replace("http:", "ws:") + "/api/live",
      { headers: { cookie: b } },
    );
    sockets.push(socket);
    const signal = (predicate) =>
      new Promise((resolve, reject) => {
        const timer = setTimeout(() => {
          socket.off("message", onMessage);
          reject(Error("WebSocket timeout"));
        }, 7000);
        function onMessage(buffer) {
          const packet = JSON.parse(buffer);
          if (predicate(packet)) {
            clearTimeout(timer);
            socket.off("message", onMessage);
            resolve(packet);
          }
        }
        socket.on("message", onMessage);
      });
    const first = await signal(
      (s) => s.hero?.name === "Торин" && s.visitors.length === 2,
    );
    assert.equal(first.hero.quest, null);
    const received = signal((s) => s.chat.some((m) => m.name === "Эрина"));
    assert.equal((await send("chat", { phrase: 0 }, a)).status, 200);
    await received;
    assert.equal(
      (await send("action", { type: "travel", to: "morthal" }, a)).status,
      200,
    );
    assert.equal((await send("action", { type: "gather" }, a)).status, 409);
    socket.terminate();
    await server.stop();
    server = await launch(dir);
    const world = await (
      await fetch(server.url + "/api/world", { headers: { cookie: a } })
    ).json();
    assert.equal(world.hero.quest, "whiterun");
    assert.equal(world.hero.journey.to, "morthal");
    assert.equal(world.hero.name, "Эрина");
    assert.equal((await send("logout", {}, a)).status, 200);
    const signedOut = await (
      await fetch(server.url + "/api/world", { headers: { cookie: a } })
    ).json();
    assert.equal(signedOut.hero, null);
    assert.equal((await send("login", credentials("Эрина"))).status, 200);
  },
);

test("Городские контракты: награда один раз за сутки, сохранение старых героев и репутация", () => {
  const hero = createHero("Путник", 0);
  delete hero.localContracts;
  const now = 86400000 * 100 + 1000;
  const c = cityContract("whiterun");
  assert.equal(holdReputation(hero, "whiterun"), 0);
  assert.throws(() => act(hero, { type: "contract" }, now));
  hero.inventory[c.good.id] = 4;
  act(hero, { type: "contract" }, now);
  assert.equal(hero.gold, 25 + c.gold);
  assert.equal(hero.xp, c.xp);
  assert.equal(hero.inventory[c.good.id], 2);
  assert.equal(holdReputation(hero, "whiterun"), 3);
  assert.throws(() => act(hero, { type: "contract" }, now + 1000));
  assert.equal(hero.gold, 25 + c.gold);
  const loaded = JSON.parse(JSON.stringify(hero));
  act(loaded, { type: "contract" }, now + 86400000);
  assert.equal(loaded.inventory[c.good.id], 0);
  assert.equal(holdReputation(loaded, "whiterun"), 6);
  assert.equal(reputationTitle(6), "Знакомый");
  assert.equal(holdReputation(loaded, "morthal"), 0);
  assert.equal(loaded.localContracts.whiterun.total, 2);
  loaded.completed.push("whiterun");
  assert.equal(holdReputation(loaded, "whiterun"), 8);
  assert.equal(holdReputation(loaded, "morthal"), 2);
});
test("Контракт недоступен в пути, а город определяется сервером", () => {
  const hero = createHero("Путник", 1);
  const c = cityContract("whiterun");
  hero.inventory[c.good.id] = 2;
  act(hero, { type: "contract", place: "morthal", gold: 99999 }, 100000);
  assert.equal(hero.gold, 25 + c.gold);
  assert.equal(hero.localContracts.morthal, undefined);
  act(hero, { type: "travel", to: "morthal" }, 100000);
  assert.throws(() => act(hero, { type: "contract" }, 100001));
});

test("Свободное движение, смена направления и сохранение позиции",()=>{
 const hero=createHero("Путник",0),start=basePosition(hero),now=100000;
 act(hero,{type:"walk",point:{x:60,y:65}},now);
 const end=hero.journey.end,mid=now+(end-now)/2,p=worldPosition(hero,mid);
 assert.ok(p.x>start.x&&p.x<60);
 assert.throws(()=>act(hero,{type:"gather"},mid));
 act(hero,{type:"walk",point:{x:62,y:64}},mid);
 assert.deepEqual(hero.journey.from,p);
 act(hero,{type:"stop"},mid+1000);
 assert.equal(hero.journey,null);
 assert.equal(nearbyCity(basePosition(hero)),null);
 assert.throws(()=>act(hero,{type:"contract"},mid+1001));
 assert.throws(()=>act(hero,{type:"walk",point:{x:999,y:4}},mid+1001));
 const loaded=JSON.parse(JSON.stringify(hero));
 assert.deepEqual(basePosition(loaded),basePosition(hero));
});
