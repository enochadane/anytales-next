import {
  uuid,
  varchar,
  text,
  pgTable,
  timestamp,
  integer,
  json,
} from "drizzle-orm/pg-core";

export const Settings = pgTable("settings", {
  uuid: uuid("uuid").defaultRandom().primaryKey(),
  engine: varchar("engine"),
  initialOpenAIPrompt: text("initialOpenAIPrompt"),
  initialSystemPrompt: text("initialSystemPrompt"),
  storyGenPrompt: text("storyGenPrompt"),
  storyGenSystemPrompt: text("storyGenSystemPrompt"),
  pagePrompt: text("pagePrompt"),
  pageSystemPrompt: text("pageSystemPrompt"),
  imagePrompt: text("imagePrompt"),
  imageNegPrompt: text("imageNegPrompt"),
  leonardomodel: uuid("leonardomodel"),
  leonardoelements: json("leonardoelements"),
  leonardowidth: integer("leonardowidth"),
  leonardoheight: integer("leonardoheight"),
  createdAt: timestamp("createdAt", { precision: 6, withTimezone: true }),
  updatedAt: timestamp("updatedAt", { precision: 6, withTimezone: true }),
});
