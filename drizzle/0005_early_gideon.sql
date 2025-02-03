ALTER TABLE "one_time_purchase" ADD COLUMN "store_product_id" varchar;--> statement-breakpoint
ALTER TABLE "one_time_purchase" ADD COLUMN "store_transaction_id" varchar;--> statement-breakpoint
ALTER TABLE "one_time_purchase" ADD COLUMN "store_original_transaction_id" varchar;--> statement-breakpoint
ALTER TABLE "subscriptions" ADD COLUMN "store_transaction_id" varchar;--> statement-breakpoint
ALTER TABLE "subscriptions" ADD COLUMN "store_original_transaction_id" varchar;