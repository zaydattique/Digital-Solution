import {getPageEditorial} from "@/src/features/content/page-editorial-server";
import {PageEditorialContent} from "@/src/components/layout/PageEditorialContent";
import { getSiteSettings } from "@/src/lib/site";
import { copy } from "@/src/features/content/page-copy";
import { EngineeringArt } from "@/src/components/layout/EngineeringArt";
import { ArrowUpRight } from "lucide-react";
import { AgencyFooter } from "@/src/components/layout/AgencyFooter";
import { ServicePageHeader } from "./ServicePageHeader";
import type { HubPageConfig } from "@/src/features/services/types";
export async function ServiceHubView({config}:{config:HubPageConfig}){
 const site=await getSiteSettings();
 const {eyebrow,groupSlug,services}=config;
 const page=await getPageEditorial("/services/"+groupSlug);
 const heading=copy(site,groupSlug,"title",config.heading),description=copy(site,groupSlug,"intro",config.description),ctaHeading=copy(site,groupSlug,"ctaHeading",config.ctaHeading),ctaDescription=copy(site,groupSlug,"ctaDescription",config.ctaDescription),ctaButtonText=copy(site,groupSlug,"ctaButton",config.ctaButtonText);
 return <div className="hx-subpage hx-capabilities"><ServicePageHeader backHref="/" backLabel="Back to home"/>
  <main><section className="hx-subhero"><div className="hx-subcontainer"><div className="hx-hero-grid"><div className="hx-hero-copy"><span className="hx-subeyebrow">{eyebrow}</span><h1>{page?.h1||heading}</h1><p>{page?.intro||description}</p></div><EngineeringArt kind={groupSlug==="design"?"web":"system"}/></div><div className="hx-subhero-meta"><span>EXPLORE OUR CAPABILITIES</span><span>{String(services.length).padStart(2,"0")} / SPECIALIST SERVICES</span></div></div></section>
  <PageEditorialContent page={page}/>
  <section className="hx-subcontainer hx-capability-list" aria-label="Specialist capabilities"><div className="hx-subsection-head"><span>(01 / CAPABILITIES)</span><h2>Find your <em>focus.</em></h2></div>
  {services.map((service,index)=><a className="hx-capability" href={`/services/${groupSlug}/${service.slug}`} key={service.slug}><span>{String(index+1).padStart(2,"0")}</span><div><h3>{site[`service.${service.slug}.title`]||service.title}</h3><p>{site[`service.${service.slug}.shortDescription`]||service.shortDescription||service.description||service.headline}</p></div><ArrowUpRight aria-hidden="true" size={29}/></a>)}</section>
  <section className="hx-subcta"><div className="hx-subcontainer"><span>/ LET&apos;S COLLABORATE</span><h2>{ctaHeading}</h2><p>{ctaDescription}</p><a href={`/book-a-demo?service=${encodeURIComponent(groupSlug)}`}>{ctaButtonText}<ArrowUpRight size={21}/></a></div></section></main><AgencyFooter/></div>;
}