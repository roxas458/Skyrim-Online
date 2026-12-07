CREATE TABLE IF NOT EXISTS enemy_encounter_world (
 id TEXT PRIMARY KEY NOT NULL,
 ends INTEGER NOT NULL,
 revision INTEGER NOT NULL DEFAULT 0,
 state TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS enemy_encounter_expiry ON enemy_encounter_world(ends);
