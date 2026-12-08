CREATE TABLE "admin_sessions" ("token_hash" text PRIMARY KEY NOT NULL,"expires_at" timestamp with time zone NOT NULL,"created_at" timestamp with time zone DEFAULT now() NOT NULL);
--> statement-breakpoint
CREATE TABLE "admin_login_attempts" ("bucket" text PRIMARY KEY NOT NULL,"count" integer NOT NULL,"expires_at" timestamp with time zone NOT NULL);
--> statement-breakpoint
CREATE TABLE "cms_audit" ("id" serial PRIMARY KEY NOT NULL,"action" text NOT NULL,"target" text NOT NULL,"previous" text,"next" text,"created_at" timestamp with time zone DEFAULT now() NOT NULL);
--> statement-breakpoint
CREATE TABLE "enquiry_management" ("enquiry_id" integer PRIMARY KEY NOT NULL REFERENCES "demo_requests"("id") ON DELETE CASCADE,"status" text DEFAULT 'new' NOT NULL,"notes" text DEFAULT '' NOT NULL,"updated_at" timestamp with time zone DEFAULT now() NOT NULL);
