import {EditorialPage} from "@/src/components/layout/EditorialPage";
import {pageMetadata} from "@/src/lib/seo";
import { getPublishedGuides } from "@/src/features/guides/published";
import {GuideDirectory} from "@/src/features/guides/GuideDirectory";
export async function generateMetadata(){return pageMetadata("/guides","Software development guides for UK and US businesses","Practical development briefs for websites, e-commerce, ordering systems and SaaS products, organised by market and industry.");}
export default async function Guides(){const guides=await getPublishedGuides();return <EditorialPage label="DEVELOPMENT / GUIDES" title="Development guides." intro="Explore software development, websites, commerce and business systems by industry and location." art="document" reading><section className="hx-guide-directory"><div className="hx-subcontainer hx-editorial-body"><GuideDirectory guides={guides.map(({slug,title,description,market,area,industry,service})=>({slug,title,description,market,area,industry,service}))}/></div></section></EditorialPage>;}
