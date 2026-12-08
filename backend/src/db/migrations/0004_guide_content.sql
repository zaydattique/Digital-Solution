CREATE TABLE "guide_content" ("slug" text PRIMARY KEY NOT NULL,"draft" jsonb NOT NULL,"published" jsonb,"updated_at" timestamp with time zone DEFAULT now() NOT NULL);
