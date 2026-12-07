import { DatabaseSync } from "node:sqlite";
import { readFileSync, readdirSync } from "node:fs";
export function openDB(path) {
  const native = new DatabaseSync(path);
  native.exec(
    "PRAGMA journal_mode=WAL; PRAGMA foreign_keys=ON; PRAGMA busy_timeout=5000",
  );
  native.exec("CREATE TABLE IF NOT EXISTS _migrations (name TEXT PRIMARY KEY)");
  const dir = new URL("../drizzle/", import.meta.url);
  for (const name of readdirSync(dir)
    .filter((n) => n.endsWith(".sql"))
    .sort()) {
    if (native.prepare("SELECT 1 FROM _migrations WHERE name=?").get(name))
      continue;
    native.exec("BEGIN IMMEDIATE");
    try {
      native.exec(readFileSync(new URL(name, dir), "utf8"));
      native.prepare("INSERT INTO _migrations VALUES (?)").run(name);
      native.exec("COMMIT");
    } catch (e) {
      native.exec("ROLLBACK");
      throw e;
    }
  }
  const batches=new WeakMap();
  return {
    batch:async statements=>{
      native.exec("BEGIN IMMEDIATE");
      try{const results=statements.map(s=>({meta:batches.get(s)()}));native.exec("COMMIT");return results;}
      catch(e){native.exec("ROLLBACK");throw e;}
    },
    close: () => native.close(),
    prepare(sql) {
      const stmt = native.prepare(sql);
      return {
        bind(...args) {
          const bound={
            first: async () => stmt.get(...args) || null,
            all: async () => ({ results: stmt.all(...args) }),
            run: async () => ({ meta: stmt.run(...args) }),
          };batches.set(bound,()=>stmt.run(...args));return bound;
        },
      };
    },
  };
}
