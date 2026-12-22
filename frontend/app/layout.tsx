import {AnalyticsConsent} from "@/src/features/analytics/AnalyticsConsent";
import type { Metadata, Viewport } from "next";
import { Manrope } from "next/font/google";
import "@/src/features/home/styles/home.css";
import { siteOrigin } from "@/src/lib/seo";
import { brandAssets, brandIcons } from "@/src/components/brand/assets";
import { getSiteSettings } from "@/src/lib/site";
import { DeferredEnquiryAssistant } from "@/src/features/contact/components/DeferredEnquiryAssistant";
import { SiteProvider } from "@/src/components/brand/SiteContext";

export const dynamic = "force-dynamic";

const primaryFont = Manrope({
  variable: "--font-manrope",
  subsets: ["latin"],
  display: "swap",
});

export async function generateMetadata(): Promise<Metadata> {
  const settings = await getSiteSettings();
  const name = settings["brand.name"] || "HavocX Agency";
  const description = settings["brand.description"] || "";
  return {
    metadataBase: new URL(siteOrigin),
    title: { default: name, template: `%s | ${name}` },
    description,
    applicationName: name,
    ...(settings["search.bingVerification"]?{verification:{other:{"msvalidate.01":settings["search.bingVerification"]}}}:{}),
    alternates: { types: { "application/json": [{url:"/api/public/capabilities",title:"HavocX service catalogue"}], "text/plain": [{url:"/llms.txt",title:"HavocX content index"}] } },
    openGraph: { siteName: name, description, locale: "en_US", type: "website", images: [{ url: settings["brand.ogImageUrl"] || brandAssets.socialShare, alt: "HavocX Agency — Built to work. Engineered to last.", ...(settings["brand.ogImageUrl"] && settings["brand.ogImageUrl"] !== brandAssets.socialShare ? {} : {width:1200,height:630}) }] },
    twitter: { card: "summary_large_image", title: name, description, images: [settings["brand.ogImageUrl"] || brandAssets.socialShare] },
    icons: settings["brand.faviconUrl"] && settings["brand.faviconUrl"] !== brandAssets.favicon ? { icon: settings["brand.faviconUrl"], shortcut: settings["brand.faviconUrl"], apple: brandAssets.appleTouchIcon } : brandIcons,
  };
}


export const viewport: Viewport = {
  themeColor: "#0B0B0B",
  colorScheme: "dark",
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const siteSettings = await getSiteSettings();
  const publicSettings=Object.fromEntries(Object.entries(siteSettings).filter(([key])=>!['contact.formSubmitRecipient','checkout.whatsappNumber'].includes(key)&&(/^(brand|contact|social|navigation|footer)\./.test(key)||key.startsWith('copy.contact.'))));
  return (
    <html lang="en" className="ds-motion-ready">
      <body
        className={`${primaryFont.className} ${primaryFont.variable} antialiased`}
        style={{ "--font-primary": "var(--font-manrope)" } as React.CSSProperties}
      >
        <SiteProvider settings={publicSettings}>{children}<DeferredEnquiryAssistant/><AnalyticsConsent measurementId={siteSettings["analytics.ga4"]||""}/></SiteProvider>
      </body>
    </html>
  );
}
