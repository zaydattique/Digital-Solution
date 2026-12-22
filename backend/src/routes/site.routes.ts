import { createHash, timingSafeEqual } from "node:crypto";
import { z } from "zod";
import { Router } from "express";
import { getDatabase } from "../db/client.js";
import { eq } from "drizzle-orm";
import { cmsAudit, siteSettings } from "../db/schema.js";

export const SITE_KEYS = [
  "brand.name", "brand.tagline", "brand.logoUrl", "brand.faviconUrl", "brand.ogImageUrl",
  "redirect.rules", "navigation.primary", "navigation.footer", "footer.heading", "footer.ctaLabel",
  "analytics.ga4","search.bingVerification","search.review",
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
  router.get("/", async (req, res, next) => {
    try {
      const rows = await getDatabase().select().from(siteSettings);
      const privateKeys=new Set(["contact.formSubmitRecipient","checkout.whatsappNumber","search.review"]);const includePrivate=verifyAdminKey(req.get("X-Admin-Key"));const values = Object.fromEntries(rows.filter(row=>includePrivate||!privateKeys.has(row.key)).map(({ key, value }) => [key, value]));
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
      const seoSetting = /^seo\.page:\/(?:[a-z0-9-]+(?:\/[a-z0-9-]+){0,2})?$/.test(key) && !/^seo\.page:\/(?:admin|checkout|api|services\/software-tools)(?:\/|$)/.test(key);
      const serviceBody=/^service\.[a-z0-9-]{3,64}\.body$/.test(key);
      const pageCopy=/^copy\.(home|about|process|technologies|services|portfolio|industries|insights|guides|reviews|contact|development|design)\.[a-zA-Z0-9]+$/.test(key);
      const editableServiceField = serviceBody || pageCopy || seoSetting || isEditableServiceSetting(key) || /^project[.][123][.](summary|scope|outcome)$/.test(key);
      if ((!SITE_KEYS.includes(key as typeof SITE_KEYS[number]) && !editableServiceField) || typeof value !== "string" || value.length > (serviceBody ? 48000 : key==="redirect.rules" ? 10000 : key.startsWith("legal.") && key.endsWith("Body") ? 12000 : 3000)) {
        res.status(400).json({ success: false, error: { code: "INVALID_SETTING", message: "Invalid site setting" } }); return;
      }
      if (/^project[.][123][.]approved$/.test(key) && !["", "true", "false"].includes(value)) {
        res.status(400).json({ success: false, error: { code: "INVALID_APPROVAL", message: "Use true or false for project approval" } }); return;
      }
      if(key==="search.review"){
        try{const review=z.array(z.object({engine:z.enum(["google","bing","ai"]),path:z.string().max(160).regex(/^\/(?:[a-z0-9-]+(?:\/[a-z0-9-]+){0,3})?$/),result:z.enum(["seen","not-seen","inconclusive"]),query:z.string().min(1).max(140).refine(v=>!/[<>]/.test(v)),checkedAt:z.iso.datetime()}).strict()).max(10);if(!review.safeParse(JSON.parse(value)).success)throw new Error("Invalid review");}
        catch{res.status(400).json({success:false});return;}
      }
      if ((key==="analytics.ga4" && value && !/^G-[A-Z0-9]{4,20}$/.test(value)) || (key==="search.bingVerification" && value && !/^[a-zA-Z0-9_-]{10,100}$/.test(value))) {
        res.status(400).json({success:false,error:{code:"INVALID_VERIFICATION",message:"Invalid analytics or verification ID."}});return;
      }
      if (key === "social.website" && value !== "https://havocxagency.site") {
        res.status(400).json({ success: false, error: { code: "INVALID_CANONICAL_ORIGIN", message: "The public website origin is fixed." } }); return;
      }
      if(key==="redirect.rules"){const path=z.string().max(180).regex(/^\/[a-z0-9-]+(?:\/[a-z0-9-]+){0,5}$/).refine(s=>!/^\/(admin|api|checkout|assets|_next|services\/software-tools)(\/|$)/.test(s));const allowed=["/","/about","/services","/services/development","/services/design","/services/marketing-seo/technical-seo","/portfolio","/process","/technologies","/industries","/insights","/guides","/reviews","/book-a-demo","/privacy-policy","/terms-of-service"];const schema=z.array(z.object({source:path,destination:z.string().refine(s=>allowed.includes(s)),permanent:z.boolean()}).strict()).max(30);try{const result=schema.safeParse(JSON.parse(value));if(!result.success||new Set(result.data.map(row=>row.source)).size!==result.data.length||result.data.some(row=>allowed.includes(row.source)))throw new Error("Invalid redirect");}catch{res.status(400).json({success:false,error:{code:"INVALID_REDIRECT",message:"Use a unique retired path and a supported public destination."}});return;}}
      if(serviceBody){const plain=z.string().trim().min(1).max(2500).refine(s=>!/<\/?[a-z][^>]*>/i.test(s));const schema=z.object({deliverables:z.array(z.object({title:plain,desc:plain}).strict()).min(1).max(12),workflowSteps:z.array(z.object({title:plain,desc:plain}).strict()).min(1).max(12),techStack:z.array(z.string().trim().min(1).max(80)).max(24),faq:z.array(z.object({question:plain,answer:plain}).strict()).max(12)}).strict();try{if(!schema.safeParse(JSON.parse(value)).success)throw new Error("Invalid service body");}catch{res.status(400).json({success:false,error:{code:"INVALID_SERVICE_BODY",message:"Invalid service sections"}});return;}}
      if(pageCopy&&/<\/?[a-z][^>]*>/i.test(value)){res.status(400).json({success:false,error:{code:"INVALID_COPY",message:"Use plain text"}});return;}
      if (key==="navigation.primary"||key==="navigation.footer") {
        const allowed=key==="navigation.primary"?["/portfolio","/services","/about","/process","/guides"]:["/about","/services","/portfolio","/process","/technologies","/industries","/insights","/guides","/reviews","/services/marketing-seo/technical-seo","/book-a-demo"];
        try{const parsed:unknown=JSON.parse(value);if(!Array.isArray(parsed)||parsed.length!==allowed.length||!allowed.every(href=>parsed.filter((link:unknown)=>typeof link==="object"&&link!==null&&"href" in link&&link.href===href).length===1)||!parsed.every((link:unknown)=>typeof link==="object"&&link!==null&&"label" in link&&typeof link.label==="string"&&link.label.trim().length>0&&link.label.length<=40&&!/[<>]/.test(link.label)))throw new Error("Invalid navigation");}
        catch{res.status(400).json({success:false,error:{code:"INVALID_NAVIGATION",message:"Use each required public route once with a valid label."}});return;}
      }
      if(seoSetting){try{const parsed:unknown=JSON.parse(value);if(typeof parsed!=="object"||parsed===null||!("title" in parsed)||!("description" in parsed)||typeof parsed.title!=="string"||typeof parsed.description!=="string"||parsed.title.length>75||parsed.description.length>180||/[<>]/.test(parsed.title+parsed.description))throw new Error("Invalid metadata");}catch{res.status(400).json({success:false,error:{code:"INVALID_SEO",message:"Invalid page title or description."}});return;}}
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
        const privateField=key==="contact.formSubmitRecipient"||key==="checkout.whatsappNumber"||key==="search.review";
        await tx.insert(cmsAudit).values({action:"setting.update",target:key,previous:privateField?null:prior?.value??null,next:privateField?null:value});
      });
      res.set("Cache-Control", "no-store");
      res.status(200).json({ success: true, data: { key, value } });
    } catch (error) { next(error); }
  });
  return router;
}
