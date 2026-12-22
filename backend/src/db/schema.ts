import { pgTable, serial, text, timestamp, integer, jsonb, boolean } from "drizzle-orm/pg-core";

import type { EnquiryContext } from "../schemas/contact.schema.js";

export const demoRequests = pgTable("demo_requests", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  email: text("email").notNull(),
  phone: text("phone").notNull(),
  company: text("company").notNull(),
  service: text("service").notNull(),
  subService: text("sub_service").notNull(),
  message: text("message").notNull(),
  context: jsonb("context").$type<EnquiryContext>(),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
});

export type DemoRequest = typeof demoRequests.$inferSelect;
export type NewDemoRequest = typeof demoRequests.$inferInsert;

export const siteSettings = pgTable("site_settings", {
  key: text("key").primaryKey(),
  value: text("value").notNull(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).defaultNow().notNull(),
});

export const adminAccounts=pgTable("admin_accounts",{email:text("email").primaryKey(),passwordHash:text("password_hash").notNull(),role:text("role").notNull(),disabled:boolean("disabled").notNull().default(false),createdAt:timestamp("created_at",{withTimezone:true}).defaultNow().notNull()});

export const adminSessions = pgTable("admin_sessions", {
  tokenHash: text("token_hash").primaryKey(),
  accountEmail:text("account_email").references(()=>adminAccounts.email,{onDelete:"cascade"}),
  expiresAt: timestamp("expires_at", {withTimezone:true}).notNull(),
  createdAt: timestamp("created_at", {withTimezone:true}).defaultNow().notNull(),
});
export const adminLoginAttempts = pgTable("admin_login_attempts", {
  bucket: text("bucket").primaryKey(),
  count: integer("count").notNull(),
  expiresAt: timestamp("expires_at",{withTimezone:true}).notNull(),
});
export const cmsAudit = pgTable("cms_audit",{
  id: serial("id").primaryKey(),
  action: text("action").notNull(),
  target: text("target").notNull(),
  previous: text("previous"),
  next: text("next"),
  createdAt: timestamp("created_at",{withTimezone:true}).defaultNow().notNull(),
});
export const enquiryManagement = pgTable("enquiry_management",{
  enquiryId: integer("enquiry_id").primaryKey().references(()=>demoRequests.id,{onDelete:"cascade"}),
  status: text("status").notNull().default("new"),
  notes: text("notes").notNull().default(""),
  updatedAt: timestamp("updated_at",{withTimezone:true}).defaultNow().notNull(),
});

export const guideContent=pgTable("guide_content",{slug:text("slug").primaryKey(),draft:jsonb("draft").notNull(),published:jsonb("published"),updatedAt:timestamp("updated_at",{withTimezone:true}).defaultNow().notNull()});

export const mediaAssets=pgTable("media_assets",{id:serial("id").primaryKey(),url:text("url").notNull().unique(),format:text("format").notNull(),bytes:integer("bytes").notNull(),createdAt:timestamp("created_at",{withTimezone:true}).defaultNow().notNull()});

export const contentEntries=pgTable("content_entries",{key:text("key").primaryKey(),kind:text("kind").notNull(),slug:text("slug").notNull(),draft:jsonb("draft"),published:jsonb("published"),archived:boolean("archived").notNull().default(false),updatedAt:timestamp("updated_at",{withTimezone:true}).defaultNow().notNull()});

export const analyticsDaily=pgTable("analytics_daily",{
 bucket:text("bucket").primaryKey(),
 day:text("day").notNull(),
 event:text("event").notNull(),
 path:text("path").notNull(),
 source:text("source").notNull(),
 count:integer("count").notNull().default(0),
});
