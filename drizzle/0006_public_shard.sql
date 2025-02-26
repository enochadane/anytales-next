ALTER TABLE "one_time_purchase" ADD COLUMN "expiry_time_millis" varchar;--> statement-breakpoint
ALTER TABLE "one_time_purchase" ADD COLUMN "receipt" text;--> statement-breakpoint
ALTER TABLE "subscriptions" ADD COLUMN "expiry_time_millis" varchar;--> statement-breakpoint
ALTER TABLE "subscriptions" ADD COLUMN "receipt" text;