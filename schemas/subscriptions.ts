import {
  uuid,
  pgTable,
  timestamp,
  integer,
  varchar,
  boolean,
  pgEnum,
  text,
  index,
} from "drizzle-orm/pg-core";
import { Users } from "@/schemas/users";

export const SubscriptionInterval = pgEnum("subscription_interval", [
  "weekly",
  "monthly",
  "yearly",
]);

export const SubscriptionOrigin = pgEnum("subscription_origin", [
  "android",
  "ios",
  "stripe",
]);

export const Subscriptions = pgTable(
  "subscriptions",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    userUuid: uuid("user_uuid").references(() => Users.uuid),
    storeProductId: varchar("store_product_id"),
    storeTransactionId: varchar("store_transaction_id"),
    storeOriginalTransactionId: varchar("store_original_transaction_id"),
    expiryTimeMillis: varchar("expiry_time_millis"),
    receipt: text("receipt"),
    interval: SubscriptionInterval("interval").notNull(),
    totalStories: integer("total_stories").notNull(),
    storiesLeft: integer("stories_left").notNull(),
    isUnlimited: boolean("is_unlimited").notNull().default(false),
    isActive: boolean("is_active").notNull().default(true),
    subscriptionOrigin: SubscriptionOrigin("subscription_origin"),
    createdAt: timestamp("created_at", {
      precision: 6,
      withTimezone: true,
    }).defaultNow(),
    updatedAt: timestamp("updated_at", { precision: 6, withTimezone: true })
      .defaultNow()
      .$onUpdateFn(() => new Date()),
  },
  (table) => ({
    userUuidSubscriptionsIndex: index("user_uuid_subscriptions_index").on(
      table.userUuid
    ),
    storeProductIdSubscriptionsIndex: index(
      "store_product_id_subscriptions_index"
    ).on(table.storeProductId),
  })
);
