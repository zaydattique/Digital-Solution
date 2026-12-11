import "server-only";
import { brandAssets } from "@/src/components/brand/assets";
import { cache } from "react";

export type SiteSettings = Record<string, string>;
export const defaultSiteSettings: SiteSettings = {
  "brand.name": "HavocX Agency",
  "brand.tagline": "Built to work. Engineered to last.",
  "brand.logoUrl": brandAssets.logoDark,
  "brand.faviconUrl": brandAssets.favicon,
  "brand.ogImageUrl": brandAssets.socialShare,
  "brand.description": "Independent software development and digital engineering. Websites, applications and custom systems built around your business.",
  "home.heroTitle": "Built to work. Engineered to last.",
  "home.heroDescription": "Independent software development and digital engineering. Websites, applications and custom systems built around your business.",
  "home.heroImageUrl": "",
  "home.heroVideoUrl": "",
  "project.1.approved": "true",
  "project.1.title": "D Square Clinic",
  "project.1.summary": "Website development for D Square Clinic.",
  "project.1.discipline": "Healthcare / Website",
  "project.1.imageUrl": "/assets/images/projects/dsquare-landing-1280.webp",
  "project.1.href": "https://dsquareclinic.com/",
  "project.2.approved": "true",
  "project.2.title": "Alooverse",
  "project.2.summary": "A digital experience for Alooverse in hospitality and e-commerce.",
  "project.2.discipline": "Hospitality / E-commerce",
  "project.2.imageUrl": "https://alooverse.alooverse.workers.dev/hero/potato-landed.webp",
  "project.2.href": "https://alooverse.alooverse.workers.dev/",
  "project.3.approved": "true",
  "project.3.title": "T.E.G Cleaning",
  "project.3.summary": "Website development for T.E.G Cleaning.",
  "project.3.discipline": "Service business / Website",
  "project.3.imageUrl": "",
  "project.3.href": "https://tegcarpetfurniturecleaning.com/",
  "contact.email": "manan@havocxagency.site",
  "contact.phone": process.env.CONTACT_PHONE?.trim() || "",
  "contact.phoneSecondary": "",
  "legal.lastUpdated": "",
  "legal.privacyBody": "",
  "legal.termsBody": "",
  "checkout.whatsappNumber": "",
  "social.linkedin": "",
  "social.instagram": "",
  "social.facebook": "",
  "social.website": "https://havocxagency.site",
};

export function backendAddress(path: string): string | null {
  const base = process.env.BACKEND_URL;
  // Vercel binding exists at runtime in Functions, not during next build.
  return base ? new URL(path.replace(/^\//, ""), base.endsWith("/") ? base : base + "/").toString() : null;
}

export const getSiteSettings = cache(async (): Promise<SiteSettings> => {
  const endpoint = backendAddress("api/v1/site");
  if (!endpoint) return defaultSiteSettings;
  try {
    const token=process.env.INTERNAL_CMS_TOKEN;const response = await fetch(endpoint, { ...(token&&token.length>=32?{headers:{"X-Admin-Key":token}}:{}), next: { revalidate: 60, tags: ["public-site-settings"] }, signal: AbortSignal.timeout(3500) });
    if (!response.ok) return defaultSiteSettings;
    const data: unknown = await response.json();
    if (typeof data !== "object" || data === null || !("data" in data) || typeof data.data !== "object" || data.data === null) return defaultSiteSettings;
    const settings = { ...defaultSiteSettings, ...(data.data as SiteSettings) };
    // Empty legacy settings must not hide the approved built-in brand assets.
    for (const key of ["brand.logoUrl", "brand.faviconUrl", "brand.ogImageUrl"]) if (!settings[key]?.trim()) settings[key] = defaultSiteSettings[key];
    if(!settings["contact.email"]?.trim())settings["contact.email"]=defaultSiteSettings["contact.email"];
    if(!settings["social.website"]?.trim()||settings["social.website"]==="https://havocx.agency")settings["social.website"]=defaultSiteSettings["social.website"];
    if(!settings["contact.phone"]?.trim())settings["contact.phone"]=defaultSiteSettings["contact.phone"];
    return settings;
  } catch { return defaultSiteSettings; }
});
