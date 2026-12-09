import {copy} from "@/src/features/content/page-copy";
import {getSiteSettings} from "@/src/lib/site";
import {EditorialPage} from "@/src/components/layout/EditorialPage";
import {pageMetadata} from "@/src/lib/seo";
import { getPublishedGuides } from "@/src/features/guides/published";
import {GuideDirectory} from "@/src/features/guides/GuideDirectory";
export async function generateMetadata(){return pageMetadata("/guides","Software development guides for UK and US businesses","Practical development briefs for websites, e-commerce, ordering systems and SaaS products, organised by market and industry.");}
export default async function Guides(){const site=await getSiteSettings();const c=(key:string,fallback:string)=>copy(site,"guides",key,fallback);const guides=await getPublishedGuides();return <EditorialPage label="DEVELOPMENT / GUIDES" title={c("title","Development guides.")} intro={c("intro","Explore software development, websites, commerce and business systems by industry and location.")} art="document" reading><section className="hx-guide-directory"><div className="hx-subcontainer hx-editorial-body"><GuideDirectory guides={guides.map(({slug,title,description,market,area,industry,service})=>({slug,title,description,market,area,industry,service}))}/></div></section></EditorialPage>;}
