CREATE TABLE IF NOT EXISTS road_encounter_world (
 id TEXT PRIMARY KEY NOT NULL,
 ends INTEGER NOT NULL,
 revision INTEGER NOT NULL DEFAULT 0,
 state TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS road_encounter_expiry ON road_encounter_world(ends);
