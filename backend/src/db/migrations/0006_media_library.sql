CREATE TABLE "media_assets" ("id" serial PRIMARY KEY NOT NULL,"url" text NOT NULL UNIQUE,"format" text NOT NULL,"bytes" integer NOT NULL,"created_at" timestamp with time zone DEFAULT now() NOT NULL);
