import {
  uuid,
  pgTable,
  timestamp,
  integer,
  pgEnum,
  varchar,
  text,
  index,
} from "drizzle-orm/pg-core";
import { Users } from "@/schemas/users";
import { SubscriptionOrigin } from "@/schemas/subscriptions";

export const PurchaseType = pgEnum("purchase_type", [
  "lifetime",
  "top-up",
  "unlimited",
]);

export const OneTimePurchases = pgTable(
  "one_time_purchase",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    userUuid: uuid("user_uuid").references(() => Users.uuid),
    storeProductId: varchar("store_product_id"),
    storeTransactionId: varchar("store_transaction_id"),
    storeOriginalTransactionId: varchar("store_original_transaction_id"),
    expiryTimeMillis: varchar("expiry_time_millis"),
    receipt: text("receipt"),
    type: PurchaseType("type").notNull(),
    totalStories: integer("total_stories").notNull(),
    storiesLeft: integer("stories_left").notNull(),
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
    userUuidOneTimePurchasesIndex: index(
      "user_uuid_one_time_purchases_index"
    ).on(table.userUuid),
    storeProductIdOneTimePurchasesIndex: index(
      "store_product_id_one_time_purchases_index"
    ).on(table.storeProductId),
  })
);
