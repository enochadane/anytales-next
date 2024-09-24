import {
  uuid,
  varchar,
  text,
  pgTable,
  integer,
  timestamp,
  doublePrecision,
  json,
} from "drizzle-orm/pg-core";

export const Pages = pgTable("pages", {
  uuid: uuid("uuid").defaultRandom().primaryKey(),
  storyUuid: uuid("storyUuid"),
  pageNum: integer("pageNum"),
  imgUrl: varchar("imgUrl"),
  imagePrompt: text("imagePrompt"),
  pageText: text("pageText"),
  audioLength: doublePrecision("audiolength"),
  title: text("title"),
  timestamps: json("timestamps"),
  audiourl: varchar("audiourl"),
  createdAt: timestamp("createdAt", { precision: 6, withTimezone: true }),
  updatedAt: timestamp("updatedAt", { precision: 6, withTimezone: true }),
});
