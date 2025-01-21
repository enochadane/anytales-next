DO $$ BEGIN
  CREATE TYPE "public"."purchase_interval" AS ENUM('no_expire', 'per_year');
EXCEPTION
  WHEN duplicate_object THEN null;
END $$;
--> statement-breakpoint

DO $$ BEGIN
  CREATE TYPE "public"."purchase_type" AS ENUM('lifetime', 'top-up');
EXCEPTION
  WHEN duplicate_object THEN null;
END $$;
--> statement-breakpoint
DO $$ BEGIN
  CREATE TYPE "public"."subscription_interval" AS ENUM('weekly', 'monthly');
EXCEPTION
  WHEN duplicate_object THEN null;
END $$;
--> statement-breakpoint
CREATE TABLE IF NOT EXISTS "avatars" (
	"uuid" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"filename" varchar,
	"haircolor" varchar,
	"eyecolor" varchar,
	"skincolor" varchar,
	"keywords" text,
	CONSTRAINT "avatars_filename_unique" UNIQUE("filename")
);
--> statement-breakpoint
CREATE TABLE IF NOT EXISTS "one_time_purchase" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"user_uuid" uuid,
	"type" "purchase_type" NOT NULL,
	"interval" "purchase_interval" NOT NULL,
	"total_stories" integer NOT NULL,
	"stories_left" integer NOT NULL,
	"created_at" timestamp (6) with time zone,
	"updated_at" timestamp (6) with time zone
);
--> statement-breakpoint
CREATE TABLE IF NOT EXISTS "pages" (
	"uuid" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"storyUuid" uuid,
	"pageNum" integer,
	"imgUrl" varchar,
	"imagePrompt" text,
	"pageText" text,
	"audiolength" double precision,
	"title" text,
	"timestamps" json,
	"audiourl" varchar,
	"createdAt" timestamp (6) with time zone,
	"updatedAt" timestamp (6) with time zone
);
--> statement-breakpoint
CREATE TABLE IF NOT EXISTS "settings" (
	"uuid" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"engine" varchar,
	"initialOpenAIPrompt" text,
	"initialSystemPrompt" text,
	"storyGenPrompt" text,
	"storyGenSystemPrompt" text,
	"pagePrompt" text,
	"pageSystemPrompt" text,
	"imagePrompt" text,
	"imageNegPrompt" text,
	"leonardomodel" uuid,
	"leonardoelements" json,
	"leonardowidth" integer,
	"leonardoheight" integer,
	"createdAt" timestamp (6) with time zone,
	"updatedAt" timestamp (6) with time zone
);
--> statement-breakpoint
CREATE TABLE IF NOT EXISTS "stories" (
	"uuid" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"childName" varchar(255),
	"gender" varchar(255),
	"age" double precision,
	"parentGoal" text,
	"prompt" text,
	"email" varchar(255),
	"style" varchar(255),
	"audioStyle" varchar(255),
	"audiostatus" varchar(100),
	"audiolength" double precision,
	"title" varchar(255),
	"profileuuid" uuid,
	"status" text,
	"private" boolean,
	"published" boolean,
	"createdAt" timestamp (6) with time zone,
	"updatedAt" timestamp (6) with time zone
);
--> statement-breakpoint
CREATE TABLE IF NOT EXISTS "subscriptions" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"user_uuid" uuid,
	"interval" "subscription_interval" NOT NULL,
	"total_stories" integer NOT NULL,
	"stories_left" integer NOT NULL,
	"is_active" boolean DEFAULT true NOT NULL,
	"created_at" timestamp (6) with time zone,
	"updated_at" timestamp (6) with time zone
);
--> statement-breakpoint
CREATE TABLE IF NOT EXISTS "users" (
	"uuid" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"email" varchar(255),
	"phone" varchar(255),
	"firstName" varchar(255),
	"lastName" varchar(255),
	"extraDetails" json,
	"profiles" json,
	"favorites" json,
	"hasUsedFreeStory" boolean DEFAULT false NOT NULL,
	"createdAt" timestamp (6) with time zone,
	"updatedAt" timestamp (6) with time zone
);
--> statement-breakpoint
DO $$ BEGIN
 ALTER TABLE "one_time_purchase" ADD CONSTRAINT "one_time_purchase_user_uuid_users_uuid_fk" FOREIGN KEY ("user_uuid") REFERENCES "public"."users"("uuid") ON DELETE no action ON UPDATE no action;
EXCEPTION
 WHEN duplicate_object THEN null;
END $$;
--> statement-breakpoint
DO $$ BEGIN
 ALTER TABLE "subscriptions" ADD CONSTRAINT "subscriptions_user_uuid_users_uuid_fk" FOREIGN KEY ("user_uuid") REFERENCES "public"."users"("uuid") ON DELETE no action ON UPDATE no action;
EXCEPTION
 WHEN duplicate_object THEN null;
END $$;

