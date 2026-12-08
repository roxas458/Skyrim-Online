import {advanceHeroClock} from "./game/hero-clock.js";
import {migrateAtlas} from "./game/atlas-migration.js";
import {releaseManifest} from "../public/release.js";
import {validPrologue,initializePrologue} from "../public/prologue.js";
import {civilWarSnapshot,civilWarAction} from "./game/civil-war-store.js";
import {roadEncounters} from "../public/road-encounters.js";
import {sharedPopulationSnapshot,usesSharedEncounter,sharedEnemyAction,sharedCombatComplete} from "./game/enemy-encounter-store.js";
import {roadEncounterSnapshot,sharedEncounterAction} from "./game/road-encounter-store.js";
import {coopSnapshot,coopAction} from "./game/coop-store.js";
import {settleJustice} from "./game/justice.js";
import {
  GameError,
  check,
  createHero,
  act,
  arrive,
  publicHero,
} from "./game.js";
import { messages, worldPosition, currentLocation } from "../public/world.js";
import {wildlifeEncounter,nearbyWildlife} from "../public/wildlife.js";
import {regionalClimate} from "../public/regional-weather.js";
import {calendarAt} from "../public/world-calendar.js";
import {advanceWorld,readWorldEconomy} from "./game/world-simulation.js";
import {settlementDirectory,settlementLife} from "./game/settlement-life.js";
import {recordOnline} from "./game/statistics.js";
import {createSkills,initialVitals,vitalsAt} from "../public/character.js";
import {readMarket,saveTrade,readDevelopment,saveDevelopment} from "./game/market-store.js";
import {settleInterior} from "./game/interiors.js";
import {interiorRoom} from "../public/interiors.js";
import {developmentTypes} from "./game/development.js";
import {survivalAt,survivalEnabled} from "../public/survival.js";
const encode = new TextEncoder();
const hex = (bytes) =>
  Array.from(new Uint8Array(bytes), (b) =>
    b.toString(16).padStart(2, "0"),
  ).join("");
const random = (n) => hex(crypto.getRandomValues(new Uint8Array(n)));
async function digest(text) {
  return hex(await crypto.subtle.digest("SHA-256", encode.encode(text)));
}
async function passwordHash(secret, salt) {
  const key = await crypto.subtle.importKey(
    "raw",
    encode.encode(secret),
    "PBKDF2",
    false,
    ["deriveBits"],
  );
  return hex(
    await crypto.subtle.deriveBits(
      {
        name: "PBKDF2",
        salt: encode.encode(salt),
        iterations: 100000,
        hash: "SHA-256",
      },
      key,
      256,
    ),
  );
}
function equalHash(a, b) {
  let d = a.length ^ b.length;
  for (let i = 0; i < a.length; i++) d |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return d === 0;
}
export function json(data, status = 200, extra = {}) {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      "content-type": "application/json; charset=utf-8",
      "cache-control": "no-store",
      ...extra,
    },
  });
}
const q = (db, sql, ...args) => db.prepare(sql).bind(...args);
function cookie(req, value, age) {
  return (
    "skyrim_session=" +
    value +
    "; Path=/; HttpOnly; SameSite=Lax; Max-Age=" +
    age +
    (new URL(req.url).protocol === "https:" ? "; Secure" : "")
  );
}
async function account(req, db, now) {
  const key = (req.headers.get("cookie") || "").match(
    /(?:^|;\s*)skyrim_session=([a-f0-9]{64})(?=;|$)/,
  )?.[1];
  if (!key) return null;
  const hash=await digest(key);
  for(let attempt=0;attempt<4;attempt++){
    const row=await q(db,"SELECT u.id,u.state,u.version,u.seen FROM users u JOIN sessions s ON u.id=s.user WHERE s.key=? AND s.expires>?",hash,now).first();
    if(!row)return null;
    const hero=JSON.parse(row.state);
    if(!migrateAtlas(hero,now))return row;
    const state=JSON.stringify(hero);
    const saved=await q(db,"UPDATE users SET state=?,version=version+1 WHERE id=? AND version=?",state,row.id,row.version).run();
    if(saved.meta.changes)return {...row,state,version:Number(row.version)+1};
  }
  check(false,"Мир обновляется. Повтори запрос.",409);
}
export async function snapshot(req, db, touch = true, attempt = 0) {
  const now = Date.now(),
    row = await account(req, db, now);
  await advanceWorld(db,now);
  let hero = null,heroRevision=null;
  if (row) {
    hero = JSON.parse(row.state);
    heroRevision=Number(row.version);
    const skipCombat=await sharedCombatComplete(db,hero,now);
    const clock=advanceHeroClock(hero,now,{persistVitals:false,skipCombat});
    const survivalTick=clock.survival&&touch&&now-(hero.survival.updatedAt??now)>=60000;
    const {arrived,interiorArrived,justiceTick,combatTick}=clock;
    const presenceTick=touch&&now-row.seen>12000;
    if(arrived||interiorArrived||justiceTick||combatTick||survivalTick||presenceTick){
      if(touch)recordOnline(hero,row.seen,now);
      clock.commit();
      const save = await q(
        db,
        "UPDATE users SET state=?,version=version+1,seen=? WHERE id=? AND version=?",
        JSON.stringify(hero),
        now,
        row.id,
        row.version,
      ).run();
      if (!save.meta.changes){
        check(attempt<3,"Мир обновляется. Повтори запрос.",409);
        return snapshot(req,db,touch,attempt+1);
      }
      heroRevision++;
    }
  }
  const visitors = (
    await q(
      db,
      "SELECT id,state FROM users WHERE seen>? ORDER BY seen DESC LIMIT 100",
      now - 45000,
    ).all()
  ).results.flatMap(u=>{
    const peer=u.id===row?.id&&hero?structuredClone(hero):JSON.parse(u.state);
    // Private homes are personal instances: do not expose another owner's room or path.
    if(["home","jail"].includes(interiorRoom(peer)?.kind)&&u.id!==row?.id)return [];
    return [{...publicHero(peer,now),...(row?{playerId:u.id}:{})}];
  });
  const chat = (
    await q(
      db,
      "SELECT id,name,place,message,time FROM chat ORDER BY id DESC LIMIT 24",
    ).all()
  ).results.reverse();
  const [coop,roadProgress,market,civilWar]=await Promise.all([coopSnapshot(db,row,now,visitors),roadEncounterSnapshot(db,row,now),readMarket(db,hero,now),civilWarSnapshot(db,now)]);
  const nearby=nearbyWildlife(hero,now);
  return { hero, heroRevision, visitors, chat, coop, civilWar, roadEncounters:roadProgress, enemyPopulation:await sharedPopulationSnapshot(db,hero,now,visitors,row?.id), now, wildlife:{nearby,encounter:wildlifeEncounter(hero,now,nearby)}, calendar:calendarAt(now), climate:regionalClimate(now,hero?worldPosition(hero,now):null), market };
}
export async function api(req, db) {
  try {
    const url = new URL(req.url),
      now = Date.now();
    if(req.method==="GET"&&url.pathname==="/api/civil-war")return json(await civilWarSnapshot(db,now));
    if(req.method==="GET"&&url.pathname==="/api/version")return json(releaseManifest);
    if(req.method==="GET"&&url.pathname==="/api/settlements")return json(await settlementDirectory(db,now));
    if(req.method==="GET"&&url.pathname==="/api/settlement-life"){const data=await settlementLife(db,url.searchParams.get("place"),now);check(data,"Поселение не найдено.",404);return json(data);}
    if(req.method==="GET"&&url.pathname==="/api/development"){const data=await readDevelopment(db,url.searchParams.get("place"),now);check(data,"Поселение не найдено.",404);return json(data);}
    if(req.method==="GET"&&url.pathname==="/api/simulation"){
      const [economy,progress,online]=await Promise.all([readWorldEconomy(db,now),roadEncounterSnapshot(db,null,now),q(db,"SELECT COUNT(*) AS count FROM users WHERE seen>?",now-45000).first()]);
      return json({now,calendar:calendarAt(now),economy,living:{roadCount:roadEncounters(now).length,sharedComplete:progress.filter(p=>p.count>=p.goal).length,progress,online:Number(online?.count||0)}});
    }
    if (req.method === "GET" && url.pathname === "/api/world")
      return json(await snapshot(req, db));
    check(req.method === "POST", "Метод недоступен.", 405);
    check(
      !req.headers.get("origin") || req.headers.get("origin") === url.origin,
      "Источник запроса не совпадает.",
      403,
    );
    check(
      req.headers.get("content-type")?.startsWith("application/json"),
      "Требуется JSON.",
      415,
    );
    const raw = await req.text();
    check(raw.length < 4096, "Слишком большой запрос.", 413);
    let b;
    try {
      b = JSON.parse(raw);
    } catch {
      throw new GameError("Ошибка в данных запроса.");
    }
    check(b && typeof b === "object" && !Array.isArray(b), "Требуется объект.");
    if (["/api/register", "/api/login"].includes(url.pathname)) {
      const handle =
        typeof b.name === "string"
          ? b.name.trim().normalize("NFC").toLowerCase()
          : "";
      check(
        handle.length >= 2 &&
          handle.length <= 24 &&
          typeof b.password === "string" &&
          b.password.length >= 10 &&
          b.password.length <= 128,
        "Укажи имя героя и пароль длиной от 10 до 128 символов.",
      );
      let user;
      if (url.pathname === "/api/register") {
        const h = createHero(b.name.normalize("NFC"), b.race, b.appearance),
          salt = random(16),
          hash = await passwordHash(b.password, salt);
        if(b.prologue!==undefined){check(validPrologue(b.prologue),"Заверши вступление перед созданием героя.",409);initializePrologue(h,b.prologue,now);}
        const insert = await q(
          db,
          "INSERT INTO users (handle,salt,password,state,seen) VALUES (?,?,?,?,?) ON CONFLICT(handle) DO NOTHING RETURNING id",
          handle,
          salt,
          hash,
          JSON.stringify(h),
          now,
        ).first();
        check(insert, "Имя уже занято.", 409);
        user = insert.id;
      } else {
        const row = await q(
          db,
          "SELECT id,salt,password FROM users WHERE handle=?",
          handle,
        ).first();
        const hash = await passwordHash(
          b.password,
          row?.salt || "d985c0eea6238725b002618a573a3843",
        );
        check(
          row && equalHash(hash, row.password),
          "Проверь имя и пароль.",
          401,
        );
        user = row.id;
      }
      const token = random(32);
      await q(
        db,
        "INSERT INTO sessions (key,user,expires) VALUES (?,?,?)",
        await digest(token),
        user,
        now + 2592000000,
      ).run();
      return json({ ok: true }, 200, {
        "set-cookie": cookie(req, token, 2592000),
      });
    }
    const row = await account(req, db, now);
    check(row, "Сначала войди в игру.", 401);
    if (url.pathname === "/api/logout") {
      const token = req.headers
        .get("cookie")
        .match(/(?:^|;\s*)skyrim_session=([a-f0-9]{64})/)[1];
      await q(
        db,
        "DELETE FROM sessions WHERE key=?",
        await digest(token),
      ).run();
      return json({ ok: true }, 200, { "set-cookie": cookie(req, "", 0) });
    }
    if (url.pathname === "/api/road-encounter") return json(await sharedEncounterAction(db,row,b,now));
    if (url.pathname === "/api/civil-war") return json(await civilWarAction(db,row,b,now));
    if (url.pathname === "/api/coop") return json(await coopAction(db,row,b,now));
    if (url.pathname === "/api/action") {
      check(typeof b.type==="string"&&b.type.length>0&&b.type.length<=80,"Неизвестное действие.");
      const hero=JSON.parse(row.state),context={};
      if(usesSharedEncounter(hero,b))return json(await sharedEnemyAction(db,row,b,now));
      if(b.type==="buy"||b.type==="sell"){advanceHeroClock(hero,now);context.market=await readMarket(db,hero,now);}
      if(developmentTypes.includes(b.type)){advanceHeroClock(hero,now);context.development=await readDevelopment(db,currentLocation(hero)?.id,now);}
      act(hero,b,now,context);
      recordOnline(hero,row.seen,now);
      if(context.developmentWrite){check(await saveDevelopment(db,row,hero,context.developmentWrite,now),"Поселение или состояние героя изменились. Повтори действие.",409);return json({hero});}
      if(context.trade){check(await saveTrade(db,row,hero,context.trade,now),"Склад или состояние героя изменились. Повтори действие.",409);return json({hero});}
      const save = await q(
        db,
        "UPDATE users SET state=?,version=version+1,seen=? WHERE id=? AND version=?",
        JSON.stringify(hero),
        now,
        row.id,
        row.version,
      ).run();
      check(save.meta.changes, "Состояние изменилось. Повтори действие.", 409);
      return json({ hero });
    }
    if (url.pathname === "/api/chat") {
      check(Number.isInteger(b.phrase) && messages[b.phrase], "Выбери фразу.");
      const h = JSON.parse(row.state);
      arrive(h, now);
      const saved = await q(
        db,
        "INSERT INTO chat (name,place,message,time) SELECT ?,?,?,? WHERE NOT EXISTS (SELECT 1 FROM chat WHERE name=? AND time>?)",
        h.name,
        h.place,
        messages[b.phrase],
        now,
        h.name,
        now - 2000,
      ).run();
      check(
        saved.meta.changes,
        "Подожди пару секунд перед новой репликой.",
        429,
      );
      return json({ ok: true });
    }
    throw new GameError("Страница не найдена.", 404);
  } catch (e) {
    if (!(e instanceof GameError)) console.error("World API:", e.message);
    return json(
      {
        error:
          e instanceof GameError
            ? e.message
            : "Сервер не смог обработать запрос.",
      },
      e.status || 500,
    );
  }
}
