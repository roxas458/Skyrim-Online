import { sqliteTable, text, integer } from "drizzle-orm/sqlite-core";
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
