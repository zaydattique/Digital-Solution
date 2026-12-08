import "server-only";
import { cache } from "react";

export type SiteSettings = Record<string, string>;
export const defaultSiteSettings: SiteSettings = {
  "brand.name": "HavocX Agency",
  "brand.tagline": "Built to work. Engineered to last.",
  "brand.logoUrl": "",
  "brand.faviconUrl": "",
  "brand.ogImageUrl": "",
  "brand.description": "Independent software development and digital engineering. Websites, applications and custom systems built around your business.",
  "home.heroTitle": "Built to work. Engineered to last.",
  "home.heroDescription": "Independent software development and digital engineering. Websites, applications and custom systems built around your business.",
  "home.heroImageUrl": "",
  "home.heroVideoUrl": "",
  "contact.email": "",
  "contact.phone": "",
  "contact.phoneSecondary": "",
  "legal.lastUpdated": "",
  "legal.privacyBody": "",
  "legal.termsBody": "",
  "checkout.whatsappNumber": "",
  "social.linkedin": "",
  "social.instagram": "",
  "social.facebook": "",
  "social.website": "https://havocx.agency",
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
    const response = await fetch(endpoint, { cache: "no-store", signal: AbortSignal.timeout(3500) });
    if (!response.ok) return defaultSiteSettings;
    const data: unknown = await response.json();
    if (typeof data !== "object" || data === null || !("data" in data) || typeof data.data !== "object" || data.data === null) return defaultSiteSettings;
    return { ...defaultSiteSettings, ...(data.data as SiteSettings) };
  } catch { return defaultSiteSettings; }
});
