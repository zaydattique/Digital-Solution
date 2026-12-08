import {EditorialPage} from "@/src/components/layout/EditorialPage";
import {pageMetadata} from "@/src/lib/seo";
import {guides} from "@/src/features/guides/data";
import {GuideDirectory} from "@/src/features/guides/GuideDirectory";
export async function generateMetadata(){return pageMetadata("/guides","Software development guides for UK and US businesses","Practical development briefs for websites, e-commerce, ordering systems and SaaS products, organised by market and industry.");}
export default function Guides(){return <EditorialPage label="DEVELOPMENT / GUIDES" title="Plan your next build." intro="Practical software development guides for specific business workflows in the UK and US. Find the requirements that matter before commissioning a project." art="document"><section className="hx-subcontainer hx-editorial-body"><GuideDirectory guides={guides.map(({slug,title,description,market,area,industry,service})=>({slug,title,description,market,area,industry,service}))}/></section></EditorialPage>;}
