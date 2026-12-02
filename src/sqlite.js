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
  return {
    close: () => native.close(),
    prepare(sql) {
      const stmt = native.prepare(sql);
      return {
        bind(...args) {
          return {
            first: async () => stmt.get(...args) || null,
            all: async () => ({ results: stmt.all(...args) }),
            run: async () => ({ meta: stmt.run(...args) }),
          };
        },
      };
    },
  };
}
