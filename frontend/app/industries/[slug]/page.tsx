import {getPageEditorial} from "@/src/features/content/page-editorial-server";
import {notFound} from "next/navigation";
import {redirectRetiredPath} from "@/src/features/content/redirect-server";
import {getPublishedIndustries} from "@/src/features/content/collections";
import {industryBriefs} from "@/src/features/content/industry-briefs";
import {EditorialPage} from "@/src/components/layout/EditorialPage";
import {pageMetadata} from "@/src/lib/seo";
type Props={params:Promise<{slug:string}>};
export async function generateMetadata({params}:Props){const {slug}=await params;const item=(await getPublishedIndustries()).find(i=>i.slug===slug);if(!item)return {};const metadata=await pageMetadata("/industries/"+slug,item.title+" software development",item.description);const page=await getPageEditorial("/industries/"+slug);return !industryBriefs[slug]&&!page?.sections.length?{...metadata,robots:{index:false,follow:true}}:metadata;}
export default async function Industry({params}:Props){const {slug}=await params;const item=(await getPublishedIndustries()).find(i=>i.slug===slug);if(!item){await redirectRetiredPath("/industries/"+slug);notFound();}const sections=industryBriefs[slug]||[];return <EditorialPage path={"/industries/"+slug} label="INDUSTRY / DEVELOPMENT" title={item.title+" software development"} intro={item.description}><section className="hx-subcontainer hx-editorial-body">{sections.map(s=><section className="hx-content-split hx-service-item" key={s.heading}><h2>{s.heading}</h2><p>{s.body}</p></section>)}<nav aria-label="Related development services"><h2>Explore development services</h2><p><a href="/services/development">Software development services</a></p><p><a href="/services/development/api-systems-integration">API and systems integration</a></p><p><a href="/book-a-demo">Discuss your project</a></p><p><a href="/industries">All industries</a></p></nav></section></EditorialPage>;}
