import {
  uuid,
  varchar,
  pgTable,
  timestamp,
  json,
  boolean,
  integer,
} from "drizzle-orm/pg-core";

export const Users = pgTable("users", {
  uuid: uuid("uuid").defaultRandom().primaryKey(),
  email: varchar("email", { length: 255 }),
  phone: varchar("phone", { length: 255 }),
  firstName: varchar("firstName", { length: 255 }),
  lastName: varchar("lastName", { length: 255 }),
  extraDetails: json("extraDetails"),
  profiles: json("profiles"),
  favorites: json("favorites"),
  hasUsedFreeStory: boolean("hasUsedFreeStory").notNull().default(false),
  freeStoriesLeft: integer("freeStoriesLeft").notNull().default(3),
  hasUnlimitedAccess: boolean("hasUnlimitedAccess").notNull().default(false),
  createdAt: timestamp("createdAt", { precision: 6, withTimezone: true }),
  updatedAt: timestamp("updatedAt", { precision: 6, withTimezone: true }),
});
