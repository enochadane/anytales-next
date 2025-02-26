import {
  uuid,
  pgTable,
  timestamp,
  integer,
  varchar,
  boolean,
  pgEnum,
  text,
} from "drizzle-orm/pg-core";
import { Users } from "@/schemas/users";

export const SubscriptionInterval = pgEnum("subscription_interval", [
  "weekly",
  "monthly",
]);

export const Subscriptions = pgTable("subscriptions", {
  id: uuid("id").defaultRandom().primaryKey(),
  userUuid: uuid("user_uuid").references(() => Users.uuid),
  storeProductId: varchar("store_product_id"),
  storeTransactionId: varchar("store_transaction_id"),
  storeOriginalTransactionId: varchar("store_original_transaction_id"),
  expiryTimeMillis: varchar('expiry_time_millis'),
  receipt: text('receipt'),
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
