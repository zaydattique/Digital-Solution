import type {PageEditorial} from "@/src/features/content/page-editorial";
import {PageEditorialContent} from "@/src/components/layout/PageEditorialContent";
import { copy } from "@/src/features/content/page-copy";
import type { Guide } from "@/src/features/guides/data";
import { EngineeringArt } from "@/src/components/layout/EngineeringArt";
import { ArrowUpRight } from "lucide-react";
import { ServicePageHeader } from "@/src/features/services/components/ServicePageHeader";
import { AgencyFooter } from "@/src/components/layout/AgencyFooter";
import { ProjectGallery } from "@/src/features/projects/ProjectGallery";
import type { Project } from "@/src/features/projects/data";
import type { FaqEntry } from "@/src/features/content/types";
import { getServiceItemHref, engineeringMenuGroups as serviceMenuGroups } from "@/src/features/services/data/services";

const principles = [
  { number: "01", title: "Discover", body: "Identify users, requirements, constraints and acceptance criteria." },
  { number: "02", title: "Define", body: "Define the architecture, data model and delivery milestones." },
  { number: "03", title: "Design & build", body: "Develop in reviewable increments and test critical workflows." },
  { number: "04", title: "Evolve", body: "Plan deployment, handover, monitoring and maintenance." },
];
export default function HomePage({site,guides,projects,faqs,page}:{page?:PageEditorial;site:Record<string,string>;guides:Guide[];projects:Project[];faqs:FaqEntry[]}) {
  const c=(field:string,fallback:string)=>copy(site,"home",field,fallback);
  const heroTitle = page?.h1 || site["home.heroTitle"] || "Built to work. Engineered to last.";
  const heroDescription = page?.intro || site["home.heroDescription"] || "Independent software development and digital engineering. Websites, applications and custom systems built around your business.";
  const heroImage = site["home.heroImageUrl"];
  const heroVideo = site["home.heroVideoUrl"];
  return <div className="hx-editorial" id="top">
    <ServicePageHeader />
    <main>
      <section className="hx-hero" aria-labelledby="hx-hero-title">
        <div className="hx-hero-content hx-home-hero-grid"><div className="hx-home-copy">
          <p className="hx-kicker"><span className="hx-kicker-dot" /> Independent software engineering</p>
          <h1 id="hx-hero-title">{heroTitle === "Built to work. Engineered to last." ? <>Built to work.<br/><em>Engineered<br className="hx-hero-break"/> to last.</em></> : heroTitle}</h1>
          <p className="hx-home-lead">{heroDescription}</p><p className="hx-home-proof">{c("heroValue","Plan the scope, agree the deliverables and build a website or business system you can operate and maintain.")}</p>
          <div className="hx-hero-actions"><a className="hx-primary-action" href="/book-a-demo">Request a project quote <ArrowUpRight size={20}/></a><a className="hx-secondary-action" href="/portfolio">View our work <ArrowUpRight size={18}/></a></div>
        </div><EngineeringArt kind="system"/></div>
        <div className="hx-hero-bottomline"><span>WEBSITES / APPLICATIONS / SYSTEMS</span><a href="#expertise">Explore capabilities <span aria-hidden="true">↓</span></a></div>
      </section>
      <PageEditorialContent page={page}/>
      <section className="hx-intro hx-container" id="about">
        <div className="hx-section-eyebrow"><span>(01 / THE STUDIO)</span><span>The studio</span></div>
        <div className="hx-intro-grid"><h2>{c("studioTitle","Useful by design.")}<br/><em>{c("studioAccent","Reliable by engineering.")}</em></h2><div><p>{c("studioBody","From customer-facing websites to internal business systems, we build software around real users, operational constraints and long-term maintenance.")}</p><a className="hx-text-link" href="#expertise">Explore what we do <ArrowUpRight size={19}/></a></div></div>
      </section>
      <section className="hx-work hx-container" id="work">
        <div className="hx-section-eyebrow"><span>(02 / SELECTED WORK)</span><span>Portfolio</span></div>
        <div className="hx-section-title"><h2>{c("workTitle","Work in")} <em>{c("workAccent","practice.")}</em></h2><p>{projects.length ? c("workBody","Selected websites and digital experiences.") : "Discuss relevant project examples with our team."}</p></div>
        {projects.length > 0 && <ProjectGallery projects={projects}/>}
        {!projects.length && <a className="hx-text-link" href="/book-a-demo">Discuss your project <ArrowUpRight size={19}/></a>}
        {(heroImage || heroVideo) && <div className="hx-approved-media">{heroVideo ? <video controls preload="none" playsInline poster={heroImage || undefined} src={heroVideo}/> : <img src={heroImage} alt="" loading="lazy" decoding="async" fetchPriority="low" width={960} height={540}/>}</div>}
      </section>
      <section className="hx-services" id="expertise"><div className="hx-container">
        <div className="hx-section-eyebrow"><span>(03 / EXPERTISE)</span><span>Development and design</span></div>
        <div className="hx-section-title"><h2>{c("servicesTitle","What we")} <em>{c("servicesAccent","build.")}</em></h2><p>{c("servicesBody","Websites, applications, systems and complementary design.")}</p></div>
        <div className="hx-service-list">{serviceMenuGroups.map((group, index)=><div className="hx-service-item" key={group.id}><a href={`/services/${group.id}`} className="hx-service-heading"><span className="hx-service-index">0{index + 1}</span><h3>{group.title}</h3><ArrowUpRight size={27}/></a><div className="hx-service-body"><p>{group.description}</p><div className="hx-service-index-list">{group.services.map(s=><a href={getServiceItemHref(s,group.id)} key={s}><span>{s}</span><ArrowUpRight size={16} aria-hidden="true"/></a>)}</div></div></div>)}</div>
      </div></section>
      <section className="hx-process hx-container" id="approach"><div className="hx-section-eyebrow"><span>(04 / OUR APPROACH)</span><span>Development process</span></div><div className="hx-process-grid"><div><h2>{c("processTitle","Good work starts with")} <em>{c("processAccent","clarity.")}</em></h2><p>{c("processBody","A clear path from project discovery to launch and ongoing support.")}</p></div><div className="hx-steps">{principles.map(step=><div className="hx-step" key={step.number}><span>{step.number}</span><div><h3>{c("step"+step.number+"Title",step.title)}</h3><p>{c("step"+step.number+"Body",step.body)}</p></div></div>)}</div></div></section>
      <section className="hx-services"><div className="hx-container"><div className="hx-section-eyebrow"><span>(05 / ENGINEERING)</span><span>System foundations</span></div><div className="hx-section-title"><h2>{c("techTitle","Built on")} <em>{c("techAccent","solid foundations.")}</em></h2><p>{c("techBody","Technology choices depend on each project.")}</p></div><div className="hx-tags">{c("techList","Next.js\nTypeScript\nReact\nNode.js\nExpress\nPostgreSQL").split("\n").filter(Boolean).map(tech=><span key={tech}>{tech}</span>)}</div></div></section>
      <section className="hx-process hx-container"><div className="hx-section-eyebrow"><span>(06 / APPLICATIONS)</span><span>Where software helps</span></div><div className="hx-process-grid"><h2>{c("applicationsTitle","Designed around")}<br/><em>{c("applicationsAccent","real operations.")}</em></h2><div><p>{c("applicationsBody","Online retail, service booking, customer portals, inventory and internal administration are examples of problems custom software can solve.")}</p><a className="hx-text-link" href="/book-a-demo">Explore your requirements <ArrowUpRight size={19}/></a></div></div></section>
      <section className="hx-featured-guides"><div className="hx-container"><div className="hx-section-eyebrow"><span>(07 / GUIDES)</span><span>Development resources</span></div><div className="hx-featured-guides-head"><h2>{c("guidesTitle","Plan your")}<br/><em>{c("guidesAccent","next build.")}</em></h2><a className="hx-text-link" href="/guides">All development guides <ArrowUpRight size={19}/></a></div><div className="hx-featured-guide-list">{guides.filter(guide=>["cleaning-company-online-quote-calculator","replace-excel-spreadsheets-with-business-software","customer-portal-for-job-progress-and-documents"].includes(guide.slug)).map(guide=><a href={"/guides/"+guide.slug} key={guide.slug}><span>{guide.area} / {guide.industry}</span><h3>{guide.title}</h3><p>{guide.description}</p><ArrowUpRight size={23} aria-hidden="true"/></a>)}</div></div></section>

      {faqs.length>0&&<section className="hx-subcontainer hx-editorial-body" id="faqs"><h2>Frequently asked questions</h2><div className="hx-cms-faqs">{faqs.map(faq=><details key={faq.slug}><summary>{faq.question}</summary><p>{faq.answer}</p></details>)}</div></section>}
    </main>
    <AgencyFooter />
  </div>;
}