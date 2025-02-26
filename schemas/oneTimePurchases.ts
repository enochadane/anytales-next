import {
  uuid,
  pgTable,
  timestamp,
  integer,
  pgEnum,
  varchar,
  text,
} from "drizzle-orm/pg-core";
import { Users } from "@/schemas/users";

export const PurchaseType = pgEnum("purchase_type", ["lifetime", "top-up"]);

export const OneTimePurchases = pgTable("one_time_purchase", {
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
  createdAt: timestamp("created_at", {
    precision: 6,
    withTimezone: true,
  }).defaultNow(),
  updatedAt: timestamp("updated_at", { precision: 6, withTimezone: true })
    .defaultNow()
    .$onUpdateFn(() => new Date()),
});
