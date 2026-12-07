CREATE TABLE IF NOT EXISTS coop_world (
 id INTEGER PRIMARY KEY CHECK(id=1),
 revision INTEGER NOT NULL DEFAULT 0,
 state TEXT NOT NULL
);
INSERT OR IGNORE INTO coop_world(id,revision,state) VALUES(1,0,'{"parties":[],"friends":[],"invites":[],"trades":[]}');
