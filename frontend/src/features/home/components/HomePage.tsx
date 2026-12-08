"use client";
import { ArrowDownRight, ArrowUpRight } from "lucide-react";
import { useSite } from "@/src/components/brand/SiteContext";
import { ServicePageHeader } from "@/src/features/services/components/ServicePageHeader";
import { AgencyFooter } from "@/src/components/layout/AgencyFooter";
import { ProjectGallery } from "@/src/features/projects/ProjectGallery";
import { getProjects } from "@/src/features/projects/data";
import { getServiceItemHref, engineeringMenuGroups as serviceMenuGroups } from "@/src/features/services/data/services";

const principles = [
  { number: "01", title: "Discover", body: "Identify users, requirements, constraints and acceptance criteria." },
  { number: "02", title: "Define", body: "Define the architecture, data model and delivery milestones." },
  { number: "03", title: "Design & build", body: "Develop in reviewable increments and test critical workflows." },
  { number: "04", title: "Evolve", body: "Plan deployment, handover, monitoring and maintenance." },
];
export default function HomePage() {
  const site = useSite();
  const heroTitle = site["home.heroTitle"] || "Built to work. Engineered to last.";
  const heroDescription = site["home.heroDescription"] || "Independent software development and digital engineering. Websites, applications and custom systems built around your business.";
  const heroImage = site["home.heroImageUrl"];
  const heroVideo = site["home.heroVideoUrl"];
  const projects = getProjects(site);
  return <div className="hx-editorial" id="top">
    <ServicePageHeader />
    <main>
      <section className="hx-hero" aria-labelledby="hx-hero-title">
        <div className="hx-hero-content">
          <p className="hx-kicker"><span className="hx-kicker-dot" /> Independent software engineering <span className="hx-kicker-index">/ HX ENGINEERING</span></p>
          <h1 id="hx-hero-title">{heroTitle}</h1>
          <div className="hx-hero-bottom"><div><p>{heroDescription}</p><a className="hx-text-link" href="/book-a-demo">Start a project <ArrowUpRight size={19}/></a></div><div className="hx-system-diagram" aria-hidden="true"><svg viewBox="0 0 344 126" fill="none"><g stroke="currentColor" strokeWidth="1"><path d="M8 18H104V88H8zM124 18H220V88H124zM240 18H336V88H240z"/><path d="M104 53H124M220 53H240M56 88v20h232V88" strokeDasharray="3 4"/><path d="M26 42h60M26 52h42M26 62h52M143 43h58M143 53h32M143 63h58M258 39h60v28h-60zM258 48h60M258 57h60"/></g><g fill="#F34D32"><rect x="8" y="18" width="7" height="7"/><rect x="124" y="18" width="7" height="7"/><rect x="240" y="18" width="7" height="7"/></g><g fill="currentColor" fontSize="9" fontWeight="700" textAnchor="middle"><text x="56" y="10">INTERFACE</text><text x="172" y="10">SERVICES</text><text x="288" y="10">DATA</text></g></svg><span>01 / SYSTEM ARCHITECTURE</span></div><a className="hx-circle-link" href="#expertise" aria-label="Explore development services"><ArrowDownRight size={28} /></a></div>
        </div>
        <div className="hx-hero-bottomline"><span>WEBSITES / APPLICATIONS / SYSTEMS</span><span>SCROLL TO EXPLORE ↓</span></div>
      </section>
      <section className="hx-intro hx-container" id="about">
        <div className="hx-section-eyebrow"><span>(01 / THE STUDIO)</span><span>What makes us different</span></div>
        <div className="hx-intro-grid"><h2>Useful by design.<br /><em>Reliable by engineering.</em></h2><div><p>From customer-facing websites to internal business systems, we build software around real users, operational constraints and long-term maintenance.</p><a className="hx-text-link" href="#expertise">Explore what we do <ArrowUpRight size={19}/></a></div></div>
      </section>
      <section className="hx-work hx-container" id="work">
        <div className="hx-section-eyebrow"><span>(02 / SELECTED WORK)</span><span>Ideas made tangible</span></div>
        <div className="hx-section-title"><h2>Work in <em>practice.</em></h2><p>{projects.length ? "Selected websites and digital experiences." : "Discuss relevant project examples with our team."}</p></div>
        {projects.length > 0 && <ProjectGallery projects={projects}/>}
        {!projects.length && <a className="hx-text-link" href="/book-a-demo">Discuss your project <ArrowUpRight size={19}/></a>}
        {(heroImage || heroVideo) && <div className="hx-approved-media">{heroVideo ? <video controls preload="none" playsInline poster={heroImage || undefined} src={heroVideo}/> : <img src={heroImage} alt="" loading="lazy"/>}</div>}
      </section>
      <section className="hx-services" id="expertise"><div className="hx-container">
        <div className="hx-section-eyebrow"><span>(03 / EXPERTISE)</span><span>Connected capabilities</span></div>
        <div className="hx-section-title"><h2>What we <em>build.</em></h2><p>Websites, applications, systems and complementary design.</p></div>
        <div className="hx-service-list">{serviceMenuGroups.map((group, index)=><div className="hx-service-item" key={group.id}><a href={`/services/${group.id}`} className="hx-service-heading"><span className="hx-service-index">0{index + 1}</span><h3>{group.title}</h3><ArrowUpRight size={27}/></a><div className="hx-service-body"><p>{group.description}</p><div className="hx-tags">{group.services.map(s=><a href={getServiceItemHref(s,group.id)} key={s}>{s} ↗</a>)}</div></div></div>)}</div>
      </div></section>
      <section className="hx-process hx-container" id="approach"><div className="hx-section-eyebrow"><span>(04 / OUR APPROACH)</span><span>How we create</span></div><div className="hx-process-grid"><div><h2>Good work<br />starts with <em>clarity.</em></h2><p>Our process is collaborative, intentional and built around what your business actually needs.</p></div><div className="hx-steps">{principles.map(step=><div className="hx-step" key={step.number}><span>{step.number}</span><div><h3>{step.title}</h3><p>{step.body}</p></div></div>)}</div></div></section>
      <section className="hx-services"><div className="hx-container"><div className="hx-section-eyebrow"><span>(05 / ENGINEERING)</span><span>System foundations</span></div><div className="hx-section-title"><h2>Built on <em>solid foundations.</em></h2><p>Technology choices depend on each project.</p></div><div className="hx-tags"><span>Next.js</span><span>TypeScript</span><span>React</span><span>Node.js</span><span>Express</span><span>PostgreSQL</span></div></div></section>
      <section className="hx-process hx-container"><div className="hx-section-eyebrow"><span>(06 / APPLICATIONS)</span><span>Where software helps</span></div><div className="hx-process-grid"><h2>Designed around<br/><em>real operations.</em></h2><div><p>Online retail, service booking, customer portals, inventory and internal administration are examples of problems custom software can solve.</p><a className="hx-text-link" href="/book-a-demo">Explore your requirements <ArrowUpRight size={19}/></a></div></div></section>
      <section className="hx-cta"><div className="hx-container"><p className="hx-kicker">/ YOUR NEXT CHAPTER</p><h2>Have something<br /><em>in mind?</em></h2><a href="/book-a-demo">Start a conversation <ArrowUpRight size={24}/></a></div></section>
    </main>
    <AgencyFooter />
  </div>;
}