import { uuid, varchar, text, pgTable } from "drizzle-orm/pg-core";

export const Avatars = pgTable("avatars", {
  uuid: uuid("uuid").defaultRandom().primaryKey(),
  filename: varchar("filename").unique(),
  haircolor: varchar("haircolor"),
  eyecolor: varchar("eyecolor"),
  skincolor: varchar("skincolor"),
  keywords: text("keywords"),
});
