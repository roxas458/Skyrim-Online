import { sqliteTable, text, integer, primaryKey } from "drizzle-orm/sqlite-core";
export const users = sqliteTable("users", {
  id: integer("id").primaryKey(),
  handle: text("handle").notNull().unique(),
  salt: text("salt").notNull(),
  password: text("password").notNull(),
  state: text("state").notNull(),
  version: integer("version").notNull().default(0),
  seen: integer("seen").notNull().default(0),
});
export const sessions = sqliteTable("sessions", {
  key: text("key").primaryKey(),
  user: integer("user")
    .notNull()
    .references(() => users.id),
  expires: integer("expires").notNull(),
});
export const chat = sqliteTable("chat", {
  id: integer("id").primaryKey(),
  name: text("name").notNull(),
  place: text("place").notNull(),
  message: text("message").notNull(),
  time: integer("time").notNull(),
});

export const marketStock = sqliteTable("market_stock", {
 place:text("place").notNull(), shop:text("shop").notNull(), item:text("item").notNull(), day:integer("day").notNull(), delta:integer("delta").notNull().default(0)
}, t=>[primaryKey({columns:[t.place,t.shop,t.item]})]);

export const marketWarehouse = sqliteTable("market_warehouse", {
 place:text("place").primaryKey(),day:integer("day").notNull(),revision:integer("revision").notNull().default(0),state:text("state").notNull()
});

export const coopWorld=sqliteTable("coop_world",{id:integer("id").primaryKey(),revision:integer("revision").notNull().default(0),state:text("state").notNull()});

export const roadEncounterWorld=sqliteTable("road_encounter_world",{id:text("id").primaryKey(),ends:integer("ends").notNull(),revision:integer("revision").notNull().default(0),state:text("state").notNull()});

export const enemyEncounterWorld=sqliteTable("enemy_encounter_world",{id:text("id").primaryKey(),ends:integer("ends").notNull(),revision:integer("revision").notNull().default(0),state:text("state").notNull()});
