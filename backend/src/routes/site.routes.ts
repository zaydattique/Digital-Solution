import { createHash, timingSafeEqual } from "node:crypto";
import { Router } from "express";
import { getDatabase } from "../db/client.js";
import { eq } from "drizzle-orm";
import { cmsAudit, siteSettings } from "../db/schema.js";

export const SITE_KEYS = [
  "brand.name", "brand.tagline", "brand.logoUrl", "brand.faviconUrl", "brand.ogImageUrl",
  "brand.description", "home.heroTitle", "home.heroDescription", "home.heroImageUrl", "home.heroVideoUrl",
  "contact.email", "contact.phone", "contact.phoneSecondary", "contact.formSubmitRecipient",
  "project.1.approved", "project.2.approved", "project.3.approved", "project.1.title", "project.1.imageUrl", "project.1.href", "project.1.discipline", "project.2.title", "project.2.imageUrl", "project.2.href", "project.2.discipline", "project.3.title", "project.3.imageUrl", "project.3.href", "project.3.discipline",
  "legal.lastUpdated", "legal.privacyBody", "legal.termsBody", "checkout.whatsappNumber", "social.linkedin", "social.instagram", "social.facebook", "social.website",
] as const;

export function isEditableServiceSetting(key: string): boolean {
  return /^service[.][a-z0-9-]{3,64}[.](title|heroSubtitle|shortDescription|imageUrl)$/.test(key);
}

export function verifyAdminKey(value: string | undefined): boolean {
  const expected = process.env.INTERNAL_CMS_TOKEN;
  if (!expected || expected.length < 32 || !value) return false;
  return timingSafeEqual(createHash("sha256").update(value).digest(), createHash("sha256").update(expected).digest());
}

export function createSiteRouter() {
  const router = Router();
  router.get("/", async (_req, res, next) => {
    try {
      const rows = await getDatabase().select().from(siteSettings);
      const values = Object.fromEntries(rows.map(({ key, value }) => [key, value]));
      res.set("Cache-Control", "no-store");
      res.status(200).json({ success: true, data: values });
    } catch (error) { next(error); }
  });
  router.put("/:key", async (req, res, next) => {
    try {
      if (!verifyAdminKey(req.get("X-Admin-Key"))) {
        res.status(401).json({ success: false, error: { code: "UNAUTHORIZED", message: "Not authorized" } }); return;
      }
      const key = req.params.key;
      const payload: unknown = req.body;
      const value: unknown = typeof payload === "object" && payload !== null && "value" in payload ? payload.value : undefined;
      const editableServiceField = isEditableServiceSetting(key) || /^project[.][123][.](summary|scope|outcome)$/.test(key);
      if ((!SITE_KEYS.includes(key as typeof SITE_KEYS[number]) && !editableServiceField) || typeof value !== "string" || value.length > (key.startsWith("legal.") && key.endsWith("Body") ? 12000 : 3000)) {
        res.status(400).json({ success: false, error: { code: "INVALID_SETTING", message: "Invalid site setting" } }); return;
      }
      if (/^project[.][123][.]approved$/.test(key) && !["", "true", "false"].includes(value)) {
        res.status(400).json({ success: false, error: { code: "INVALID_APPROVAL", message: "Use true or false for project approval" } }); return;
      }
      const builtInBrandAsset = (key === "brand.logoUrl" && /^\/assets\/brand\/web\/logo-horizontal-(dark|light)\.png$/.test(value)) || (key === "brand.faviconUrl" && value === "/assets/brand/favicon/favicon.ico") || (key === "brand.ogImageUrl" && value === "/assets/brand/web/social-share-1200x630.jpg");
      if (!builtInBrandAsset && (key.endsWith("Url") || key.endsWith(".href") || key.startsWith("social."))) {
        if (value && (!/^https:\/\//.test(value) || (() => { try { return new URL(value).username !== "" || new URL(value).password !== ""; } catch { return true; } })())) {
          res.status(400).json({ success: false, error: { code: "INVALID_URL", message: "Please use an absolute HTTPS URL" } }); return;
        }
      }
      if (key === "contact.formSubmitRecipient" && value && !/^(?:[a-f0-9]{32}|[^\s@/]+@[^\s@/]+\.[^\s@/]+)$/i.test(value)) {
        res.status(400).json({ success: false, error: { code: "INVALID_FORM_DESTINATION", message: "Use an email or activated FormSubmit token" } }); return;
      }
      if (key === "contact.email" && value && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) {
        res.status(400).json({ success: false, error: { code: "INVALID_EMAIL", message: "Please enter a valid email" } }); return;
      }
      await getDatabase().transaction(async tx=>{
        const [prior]=await tx.select().from(siteSettings).where(eq(siteSettings.key,key));
        await tx.insert(siteSettings).values({ key, value }).onConflictDoUpdate({ target: siteSettings.key, set: { value, updatedAt: new Date() } });
        const privateField=key==="contact.formSubmitRecipient"||key==="checkout.whatsappNumber";
        await tx.insert(cmsAudit).values({action:"setting.update",target:key,previous:privateField?null:prior?.value??null,next:privateField?null:value});
      });
      res.set("Cache-Control", "no-store");
      res.status(200).json({ success: true, data: { key, value } });
    } catch (error) { next(error); }
  });
  return router;
}
