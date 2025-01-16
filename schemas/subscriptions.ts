import {
  uuid,
  pgTable,
  timestamp,
  integer,
  boolean,
  pgEnum,
} from "drizzle-orm/pg-core";
import { Users } from "@/schemas/users";

export const SubscriptionInterval = pgEnum("subscription_interval", [
  "weekly",
  "monthly",
]);

export const Subscriptions = pgTable("subscriptions", {
  id: uuid("id").defaultRandom().primaryKey(),
  userUuid: uuid("user_uuid").references(() => Users.uuid),
  interval: SubscriptionInterval("interval").notNull(),
  totalStories: integer("total_stories").notNull(),
  storiesLeft: integer("stories_left").notNull(),
  isActive: boolean("is_active").notNull().default(true),
  createdAt: timestamp("created_at", {
    precision: 6,
    withTimezone: true,
  }).defaultNow(),
  updatedAt: timestamp("updated_at", { precision: 6, withTimezone: true })
    .defaultNow()
    .$onUpdateFn(() => new Date()),
});
