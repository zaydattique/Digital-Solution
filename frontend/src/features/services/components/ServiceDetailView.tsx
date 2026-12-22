import {buyerDecisions} from "@/src/features/services/data/buyer-decisions";
import {getPageEditorial} from "@/src/features/content/page-editorial-server";
import {PageEditorialContent} from "@/src/components/layout/PageEditorialContent";
import { serviceBody } from "@/src/features/content/service-body";
import { EngineeringArt } from "@/src/components/layout/EngineeringArt";
import { getPublishedGuides } from "@/src/features/guides/published";
import { ArrowRight, ArrowUpRight, HelpCircle } from "lucide-react";
import type { ServiceDetail } from "@/src/features/services/types";
import { ServicePageHeader } from "./ServicePageHeader";
import { AgencyFooter } from "@/src/components/layout/AgencyFooter";
import { getSiteSettings } from "@/src/lib/site";
import { getServiceItemHref, serviceMenuGroups, engineeringMenuGroups } from "@/src/features/services/data/services";

export async function ServiceDetailView({detail,heroImage: _heroImage}: {detail:ServiceDetail;heroImage?:string}) {
 const [site,guides]=await Promise.all([getSiteSettings(),getPublishedGuides()]);
 const key=`service.${detail.slug}`;
 const decision=buyerDecisions[detail.slug];
 const body=serviceBody(site,detail);
 const publishedTitle=site[`${key}.title`]||detail.title;
 const publishedHero=site[`${key}.heroSubtitle`]||detail.heroSubtitle||detail.headline;
 const publishedSummary=site[`${key}.shortDescription`]||detail.shortDescription||detail.description;
 const publishedImage=site[`${key}.imageUrl`];
 // Use vector hero art; retain the legacy argument for existing callers.
 void _heroImage;
 const currentGroup=serviceMenuGroups.find(group=>group.services.some(name=>getServiceItemHref(name,group.id).endsWith(`/${detail.slug}`)));
 const serviceLabel=currentGroup?.services.find(name=>getServiceItemHref(name,currentGroup.id).endsWith(`/${detail.slug}`));
 const contactHref = currentGroup ? `/book-a-demo?service=${encodeURIComponent(currentGroup.id)}${serviceLabel?`&focus=${encodeURIComponent(serviceLabel)}`:""}`:"/book-a-demo";
 const publicGroup = engineeringMenuGroups.find(group=>group.id===currentGroup?.id);
 const page=currentGroup?await getPageEditorial("/services/"+currentGroup.id+"/"+detail.slug):undefined;
 const relatedServices = (publicGroup?.services ?? currentGroup?.services ?? []).filter(service=>service!==serviceLabel).slice(0,4);
 return <div className="hx-subpage hx-service-detail"><ServicePageHeader/>
 <main>
 <section className="hx-subhero hx-detail-page-hero"><div className="hx-subcontainer">
  <div className="hx-hero-grid"><div className="hx-hero-copy"><span className="hx-subeyebrow">/ {currentGroup?.title||"Agency service"}</span>
  <h1>{page?.h1||publishedTitle}</h1>
  <p>{page?.intro||publishedHero||publishedSummary}</p>
  {publishedSummary && publishedSummary !== publishedHero && <p style={{marginTop:18,maxWidth:750}}>{publishedSummary}</p>}
  </div><EngineeringArt kind={/mobile/.test(detail.slug)?"mobile":/api|cloud|integration/.test(detail.slug)?"network":/crm|erp|cms|software|saas/.test(detail.slug)?"data":/website|web-app|design|commerce/.test(detail.slug)?"web":"system"}/></div><div className="hx-subhero-meta"><span>CREATED FOR YOUR BUSINESS</span><a href={contactHref}>Discuss your project ↗</a></div>
 </div></section>
 <PageEditorialContent page={page}/>
 <section id="deliverables" className="hx-subcontainer hx-capability-list"><div className="hx-subsection-head"><span>(01 / WHAT WE DELIVER)</span><h2>What we deliver.</h2></div>
 {body.deliverables.map((item,index)=><article className="hx-capability" key={item.title}><span>{String(index+1).padStart(2,"0")}</span><div><h3>{item.title}</h3><p>{item.desc}</p></div><ArrowUpRight size={28}/></article>)}
 </section>
 <section className="hx-services"><div className="hx-container"><div className="hx-section-eyebrow"><span>(02 / PROCESS)</span><span>How we work</span></div><div className="hx-section-title"><h2>Development process.</h2></div>
 {body.workflowSteps.map((step,index)=><article key={index} className="hx-service-item"><div className="hx-service-heading"><span className="hx-service-index">{String(index+1).padStart(2,"0")}</span><h3>{step.title}</h3><ArrowUpRight size={25}/></div><div className="hx-service-body"><p>{step.desc}</p></div></article>)}</div></section>
 {decision&&<section className="hx-subcontainer hx-editorial-body"><div className="hx-content-split hx-service-item"><h2>Scope and pricing factors</h2><p>{decision.cost}</p></div><div className="hx-content-split hx-service-item"><h2>Compare your options</h2><p>{decision.compare}</p></div></section>}
 <section className="hx-subcontainer hx-capability-list">{body.techStack.length > 0 && <><div className="hx-subsection-head"><span>(03 / FOUNDATIONS)</span><h2>Technologies.</h2></div><div className="hx-tags" style={{justifyContent:"start",marginBottom:90}}>{body.techStack.map(item=><span key={item}>{item}</span>)}</div></>}
 <div className="hx-subsection-head"><span>(04 / QUESTIONS)</span><h2>Frequently asked questions.</h2></div>
 {body.faq.map(item=><details className="ds-service-faq-item" key={item.question}><summary className="ds-service-faq-trigger"><span><HelpCircle aria-hidden="true" size={17}/>{item.question}</span><ArrowUpRight aria-hidden="true" size={17}/></summary><p className="ds-service-faq-answer">{item.answer}</p></details>)}
 </section>
 {relatedServices.length>0&&<section className="hx-subcontainer hx-capability-list"><div className="hx-subsection-head"><span>(05 / EXPLORE)</span><h2>Related services.</h2></div>{relatedServices.map((service,index)=><a className="hx-capability" key={service} href={getServiceItemHref(service,currentGroup?.id??"")}><span>0{index+1}</span><div><h3>{service}</h3></div><ArrowRight size={24}/></a>)}</section>}
 {guides.some(guide=>guide.focus===detail.slug)&&<section className="hx-subcontainer hx-capability-list"><div className="hx-subsection-head"><span>DEVELOPMENT GUIDES</span><h2>Explore a real business problem.</h2><p>Compare available approaches, plan the requirements and decide whether custom development is the right fit.</p></div>{guides.filter(guide=>guide.focus===detail.slug).map(guide=><a className="hx-capability" key={guide.slug} href={"/guides/"+guide.slug}><span>{guide.market}</span><div><h3>{guide.title}</h3><p>{guide.description}</p></div><ArrowUpRight size={24}/></a>)}</section>}
 {["custom-software-development","api-systems-integration","crm-erp-development"].includes(detail.slug)&&<section className="hx-subcontainer hx-capability-list"><h2>Plan a workflow change</h2><p><a href="/tools/workflow-automation-planner">Compare automation, existing software and custom development</a></p></section>}
 {detail.slug==="custom-software-development"&&<section className="hx-subcontainer hx-capability-list"><div className="hx-subsection-head"><span>PROJECT PLANNING TOOL</span><h2>Replace your spreadsheet with the right system.</h2></div><a className="hx-capability" href="/tools/spreadsheet-replacement-assessment"><span>01</span><div><h3>Spreadsheet replacement assessment</h3><p>Compare a spreadsheet, an existing workflow tool and a bespoke application. Generate a requirements brief in five questions.</p></div><ArrowUpRight size={24}/></a></section>}
 {["custom-website-development","ecommerce-development"].includes(detail.slug)&&<section className="hx-subcontainer hx-capability-list"><div className="hx-subsection-head"><span>PROJECT PLANNING TOOL</span><h2>Define the scope before requesting a quote.</h2></div><a className="hx-capability" href="/tools/website-development-scope-planner"><span>02</span><div><h3>Website development scope planner</h3><p>Specify your pages, content, enquiry or ordering journey, integrations and launch requirements.</p></div><ArrowUpRight size={24}/></a></section>}
 {publishedImage&&<section className="hx-subcontainer"><img src={publishedImage} alt={publishedTitle+" illustration"} decoding="async" loading="lazy" width={1200} height={675} style={{width:"100%",height:"auto",objectFit:"contain"}}/></section>}
 <section className="hx-subcta"><div className="hx-subcontainer"><span>/ YOUR NEXT CHAPTER</span><h2>Discuss your project.</h2><a href={contactHref}>Discuss your project <ArrowUpRight size={22}/></a></div></section>
 </main><AgencyFooter/></div>;
}
