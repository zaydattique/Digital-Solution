import {getPageEditorial} from "@/src/features/content/page-editorial-server";
import { getPublishedProjects, getPublishedFaqs } from "@/src/features/content/collections";
import type { Metadata } from "next";
import { pageMetadata, publishedOrigin, siteOrigin, absoluteUrl } from "@/src/lib/seo";
import { getPublishedGuides } from "@/src/features/guides/published";
import HomePage from "@/src/features/home/components/HomePage";
import { getSiteSettings } from "@/src/lib/site";

export async function generateMetadata(): Promise<Metadata> { const settings = await getSiteSettings(); return pageMetadata("/", "Custom Software, Website & App Development", settings["brand.description"] || "Independent software development and digital engineering. Websites, applications and custom systems built around your business."); }


export default async function Home() {
  const [settings,guides,projects,faqs] = await Promise.all([getSiteSettings(),getPublishedGuides(),getPublishedProjects(),getPublishedFaqs()]);
  const page=await getPageEditorial("/");
  return (
    <>
      {publishedOrigin && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify({
              "@context": "https://schema.org",
              "@graph": [
                {
                  "@type": "Organization",
                  "@id": absoluteUrl("/#organization"),
                  name: settings["brand.name"] || "HavocX Agency",
                  url: siteOrigin,
                  logo: absoluteUrl("/assets/brand/logo/HavocX_Monogram_Square.png"),
                  ...(settings["contact.email"] ? {email:settings["contact.email"]}:{}),
                  ...(settings["contact.phone"] ? {telephone:settings["contact.phone"]}:{}),
                  ...([settings["social.linkedin"],settings["social.instagram"],settings["social.facebook"]].filter(url=>url&&/^https:\/\//.test(url)).length?{sameAs:[settings["social.linkedin"],settings["social.instagram"],settings["social.facebook"]].filter(url=>url&&/^https:\/\//.test(url))}:{}),
                },
                {
                  "@type": "WebSite",
                  "@id": absoluteUrl("/#website"),
                  name: settings["brand.name"] || "HavocX Agency",
                  url: siteOrigin,
                  publisher: { "@id": absoluteUrl("/#organization") },
                  inLanguage: "en",
                },
              ],
            }).replace(/</g, "\\u003c"),
          }}
        />
      )}
      <HomePage page={page} site={settings} guides={guides} projects={projects} faqs={faqs} />
    </>
  );
}
