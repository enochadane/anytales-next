//import { timestamp, mysqlTable, varchar, text, int, boolean, double } from "drizzle-orm/mysql-core";
import {
  uuid,
  varchar,
  text,
  pgTable,
  timestamp,
  doublePrecision,
  boolean,
} from "drizzle-orm/pg-core";

export const Stories = pgTable("stories", {
  uuid: uuid("uuid").defaultRandom().primaryKey(),
  childName: varchar("childName", { length: 255 }),
  gender: varchar("gender", { length: 255 }),
  age: doublePrecision("age"),
  parentGoal: text("parentGoal"),
  prompt: text("prompt"),
  email: varchar("email", { length: 255 }),
  style: varchar("style", { length: 255 }),
  audioStyle: varchar("audioStyle", { length: 255 }),
  audioStatus: varchar("audiostatus", { length: 100 }),
  audioLength: doublePrecision("audiolength"),
  title: varchar("title", { length: 255 }),
  profileUuid: uuid("profileuuid"),
  status: text("status"),
  private: boolean("private"),
  published: boolean("published"),
  createdAt: timestamp("createdAt", { precision: 6, withTimezone: true }),
  updatedAt: timestamp("updatedAt", { precision: 6, withTimezone: true }),
});
