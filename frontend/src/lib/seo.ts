import type { Metadata } from "next";
import { brandAssets } from "@/src/components/brand/assets";
import { readSeoOverride } from "@/src/features/content/navigation";
import { getSiteSettings } from "./site";
import {getPageEditorial} from "@/src/features/content/page-editorial-server";
import {legacySearchPath} from "@/src/features/content/page-registry";

// A single public origin drives canonicals, structured data, the sitemap and robots.
// Indexing stays disabled until the deployment has a verified public domain.
const configured = process.env.SITE_URL ?? process.env.NEXT_PUBLIC_SITE_URL;
function parseSiteOrigin(value: string | undefined): string | undefined {
  if (!value) return undefined;
  try {
    const url = new URL(value);
    if (!["http:", "https:"].includes(url.protocol) || url.username || url.password || url.pathname !== "/" || url.search || url.hash) return undefined;
    if (process.env.NODE_ENV === "production" && url.protocol !== "https:") return undefined;
    return url.origin;
  } catch {
    return undefined;
  }
}
const canonicalOrigin = "https://havocxagency.site";
const requestedOrigin = parseSiteOrigin(configured);
// The reserved .test origin is used solely by isolated SEO/browser tests.
const isTestOrigin = requestedOrigin === "https://seo-ci.example.test";
export const publishedOrigin = process.env.VERCEL_ENV === "preview"
  ? undefined
  : requestedOrigin === canonicalOrigin || isTestOrigin ? requestedOrigin : undefined;
const previewOrigin = process.env.VERCEL_URL ? parseSiteOrigin(`https://${process.env.VERCEL_URL}`) : undefined;
export const siteOrigin = publishedOrigin ?? previewOrigin ?? canonicalOrigin;

export function absoluteUrl(path: string): string {
  return new URL(path.startsWith("/") ? path : `/${path}`, siteOrigin).toString();
}

export async function pageMetadata(path: string, title: string, description: string, locale: "en_GB" | "en_US" = "en_US"): Promise<Metadata> {
  const site = await getSiteSettings();
  const brand = site["brand.name"] || "HavocX Agency";
  const [customPage,custom]=await Promise.all([getPageEditorial(path),Promise.resolve(readSeoOverride(site,path))]);
  title=customPage?.title||custom.title||title;
  description=customPage?.description||custom.description||description;
  const displayTitle = title.replace(/Digital Solutions|HavocX Agency/g, brand);
  const shareImage = site["brand.ogImageUrl"] || brandAssets.socialShare;
  return {
    title: displayTitle,
    description,
    alternates: { canonical: path },
    robots: {index:Boolean(publishedOrigin)&&!legacySearchPath(path)&&!customPage?.noindex,follow:Boolean(publishedOrigin)},
    openGraph: {
      type: path.startsWith("/guides/") || path.startsWith("/insights/") ? "article" : "website",
      url: absoluteUrl(path),
      siteName: brand,
      title: displayTitle,
      description,
      locale,
      images: [{url: customPage?.image || shareImage, alt: customPage?.image ? customPage.alt : "HavocX Agency — Built to work. Engineered to last.", ...(!customPage?.image && shareImage === brandAssets.socialShare ? {width:1200,height:630} : {})}],
    },
    twitter: { card: "summary_large_image", title: displayTitle, description, images: [customPage?.image || shareImage] },
  };
}

export function serviceStructuredData(path: string, name: string, description: string, hubPath: string, companyName = "HavocX Agency") {
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Service",
        "@id": absoluteUrl(path) + "#service",
        name,
        description,
        url: absoluteUrl(path),
        provider: { "@type": "Organization", "@id": absoluteUrl("/#organization"), name: companyName, url: siteOrigin },
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Home", item: absoluteUrl("/") },
          { "@type": "ListItem", position: 2, name: "Services", item: absoluteUrl(hubPath) },
          { "@type": "ListItem", position: 3, name, item: absoluteUrl(path) },
        ],
      },
    ],
  };
}
