CREATE TABLE "analytics_daily" (
 "bucket" text PRIMARY KEY NOT NULL,
 "day" text NOT NULL,
 "event" text NOT NULL,
 "path" text NOT NULL,
 "source" text NOT NULL,
 "count" integer DEFAULT 0 NOT NULL
);
