import {getPageEditorial} from "@/src/features/content/page-editorial-server";
import {PageEditorialContent} from "@/src/components/layout/PageEditorialContent";
import {copy} from "@/src/features/content/page-copy";
import {getSiteSettings} from "@/src/lib/site";
import { getPublishedTestimonials } from "@/src/features/content/collections";
import type { Metadata } from "next";
import { pageMetadata } from "@/src/lib/seo";
import { EngineeringArt } from "@/src/components/layout/EngineeringArt";
import { ArrowUpRight } from "lucide-react";
import { ServicePageHeader } from "@/src/features/services/components/ServicePageHeader";
import { AgencyFooter } from "@/src/components/layout/AgencyFooter";
import { engineeringMenuGroups as serviceMenuGroups } from "@/src/features/services/data/services";

export async function generateMetadata(): Promise<Metadata> { return pageMetadata("/reviews", "How We Work | HavocX Agency", "Learn how HavocX Agency approaches software development, design and engineering projects."); }


const deliveryApproach = [
  {
    title: "Understand the challenge",
    description: "We start with your goals, audience, existing channels and the problems you want to solve.",
  },
  {
    title: "Agree on the work",
    description: "Project priorities and deliverables are defined before we begin implementation.",
  },
  {
    title: "Review and refine",
    description: "We check the work against the agreed brief and review opportunities for improvement.",
  },
] as const;

/**
 * Keep the existing /reviews URL reachable. Customer testimonials are intentionally
 * not displayed until independently verified and cleared for publication.
 */
export default async function ClientReviewsPage() {
 const [testimonials,site]=await Promise.all([getPublishedTestimonials(),getSiteSettings()]);const c=(key:string,fallback:string)=>copy(site,"reviews",key,fallback);
 const page=await getPageEditorial("/reviews");
 return <div className="hx-subpage"><ServicePageHeader/><main>
  <section className="hx-subhero"><div className="hx-subcontainer"><div className="hx-hero-grid"><div className="hx-hero-copy"><span className="hx-subeyebrow">/ OUR APPROACH</span><h1>{page?.h1||<>{c("title","Practical work.")}<br/>{c("accent","Clear expectations.")}</>}</h1><p>{page?.intro||c("intro","Every project starts with your business needs. We connect creative strategy, design and engineering around a defined scope.")}</p></div><EngineeringArt kind="process"/></div><div className="hx-subhero-meta"><span>HOW WE WORK</span><span>HAVOCX AGENCY</span></div></div></section>
  <PageEditorialContent page={page}/>
  <section className="hx-subcontainer hx-capability-list"><div className="hx-subsection-head"><span>(01 / PROCESS)</span><h2>{c("sectionTitle","How we work.")}</h2></div>{deliveryApproach.map((step,index)=><article className="hx-capability" key={step.title}><span>0{index+1}</span><div><h3>{step.title}</h3><p>{step.description}</p></div><ArrowUpRight size={28}/></article>)}</section>
  {testimonials.length>0&&<section className="hx-subcontainer hx-editorial-body"><h2>Client feedback</h2><div className="hx-cms-people">{testimonials.map(item=><figure key={item.slug}><blockquote>{item.quote}</blockquote><figcaption>{item.name}{item.company&&", "+item.company}</figcaption></figure>)}</div></section>}
  <section className="hx-subcta"><div className="hx-subcontainer"><span>/ LET&apos;S COLLABORATE</span><h2>Make your next<br/>idea count.</h2><p>Explore our services or tell us what you are planning.</p><a href="/book-a-demo">Discuss your project <ArrowUpRight size={21}/></a><nav aria-label="Service categories" className="hx-tags" style={{justifyContent:"start",marginTop:36}}>{serviceMenuGroups.map(group=><a href={`/services/${group.id}`} key={group.id}>{group.title} ↗</a>)}</nav></div></section>
 </main><AgencyFooter/></div>;
}
