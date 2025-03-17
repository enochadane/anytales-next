ALTER TABLE "one_time_purchase" RENAME COLUMN "subscription_origin" TO "purchase_origin";--> statement-breakpoint
ALTER TABLE "one_time_purchase" DROP COLUMN IF EXISTS "expiry_time_millis";--> statement-breakpoint
ALTER TABLE "users" DROP COLUMN IF EXISTS "hasUsedFreeStory";