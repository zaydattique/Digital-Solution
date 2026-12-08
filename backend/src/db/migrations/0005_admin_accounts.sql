CREATE TABLE "admin_accounts" ("email" text PRIMARY KEY NOT NULL,"password_hash" text NOT NULL,"role" text NOT NULL,"disabled" boolean DEFAULT false NOT NULL,"created_at" timestamp with time zone DEFAULT now() NOT NULL);
--> statement-breakpoint
ALTER TABLE "admin_sessions" ADD COLUMN "account_email" text REFERENCES "admin_accounts"("email") ON DELETE CASCADE;
