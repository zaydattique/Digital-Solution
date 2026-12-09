import {copy} from "@/src/features/content/page-copy";
import {getSiteSettings} from "@/src/lib/site";
import { EditorialPage } from "@/src/components/layout/EditorialPage";
import { getPublishedIndustries } from "@/src/features/content/collections";
import { getPublishedGuides } from "@/src/features/guides/published";
import { pageMetadata } from "@/src/lib/seo";
export async function generateMetadata(){return pageMetadata("/industries","Industries and Business Applications","Explore software applications for service businesses, retail, healthcare, hospitality and internal operations.");}

export default async function Industries(){const site=await getSiteSettings();const c=(key:string,fallback:string)=>copy(site,"industries",key,fallback);const [guides,useCases]=await Promise.all([getPublishedGuides(),getPublishedIndustries()]);return <EditorialPage label="06 / APPLICATIONS" title={c("title","Software for real operations.")} intro={c("intro","Explore the software, websites and internal systems that support different business workflows.")}><section className="hx-subcontainer hx-editorial-body"><h2 className="hx-visually-hidden">Business sectors</h2>{useCases.map(({title,description:body},i)=><article className="hx-capability" key={title}><span>{String(i+1).padStart(2,"0")}</span><div><h3>{title}</h3><p>{body}</p></div></article>)}</section><section className="hx-subcontainer hx-editorial-body"><h2>{c("guidesHeading","Development guides by industry")}</h2><div className="hx-editorial-links">{guides.map(guide=><a href={"/guides/"+guide.slug} key={guide.slug}><span>{guide.title}</span><span aria-hidden="true">↗</span></a>)}</div></section></EditorialPage>;}
