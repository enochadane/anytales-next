import { uuid, pgTable, timestamp, integer, pgEnum } from "drizzle-orm/pg-core";
import { Users } from "@/schemas/users";

export const PurchaseType = pgEnum("purchase_type", ["lifetime", "top-up"]);
export const PurchaseInterval = pgEnum("purchase_interval", [
  "no_expire",
  "per_year",
]);

export const OneTimePurchases = pgTable("one_time_purchase", {
  id: uuid("id").defaultRandom().primaryKey(),
  userUuid: uuid("user_uuid").references(() => Users.uuid),
  type: PurchaseType("type").notNull(),
  interval: PurchaseInterval("interval").notNull(),
  totalStories: integer("total_stories").notNull(),
  storiesLeft: integer("stories_left").notNull(),
  createdAt: timestamp("created_at", { precision: 6, withTimezone: true }),
  updatedAt: timestamp("updated_at", { precision: 6, withTimezone: true }),
});
