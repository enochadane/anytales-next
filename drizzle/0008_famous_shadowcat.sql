CREATE TYPE "public"."subscription_origin" AS ENUM('android', 'ios', 'stripe');--> statement-breakpoint
ALTER TYPE "public"."purchase_type" ADD VALUE 'unlimited';--> statement-breakpoint
ALTER TYPE "public"."subscription_interval" ADD VALUE 'yearly';--> statement-breakpoint
ALTER TABLE "one_time_purchase" ADD COLUMN "subscription_origin" "subscription_origin";--> statement-breakpoint
ALTER TABLE "subscriptions" ADD COLUMN "subscription_origin" "subscription_origin";--> statement-breakpoint
CREATE INDEX IF NOT EXISTS "user_uuid_one_time_purchases_index" ON "one_time_purchase" USING btree ("user_uuid");--> statement-breakpoint
CREATE INDEX IF NOT EXISTS "store_product_id_one_time_purchases_index" ON "one_time_purchase" USING btree ("store_product_id");--> statement-breakpoint
CREATE INDEX IF NOT EXISTS "user_uuid_subscriptions_index" ON "subscriptions" USING btree ("user_uuid");--> statement-breakpoint
CREATE INDEX IF NOT EXISTS "store_product_id_subscriptions_index" ON "subscriptions" USING btree ("store_product_id");
