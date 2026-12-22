import {AnalyticsSettingsButton} from "@/src/features/analytics/AnalyticsConsent";
import {getSiteSettings} from "@/src/lib/site";
import {FooterEmail,BackToTop} from "./FooterActions";
import { ArrowUpRight, Instagram, Linkedin, Facebook, Phone } from "lucide-react";
import { navigationLinks } from "@/src/features/content/navigation";
import { Brand } from "@/src/components/brand/Brand";
import { getServiceItemHref, engineeringMenuGroups as serviceMenuGroups } from "@/src/features/services/data/services";
export async function AgencyFooter(){
 const site=await getSiteSettings();
 const name=site["brand.name"]||"HavocX Agency";
 const email=site["contact.email"];
 return <footer className="hx-footer" id="contact"><div className="hx-footer-inner">
  <div className="hx-footer-top"><div><span className="hx-footer-eyebrow">/ HAVE A PROJECT IN MIND?</span><h2>{site["footer.heading"]||<>Let&apos;s make<br/><em>it happen.</em></>}</h2></div><a className="hx-footer-contact" href="/book-a-demo">{site["footer.ctaLabel"]||"Start a project"} <ArrowUpRight size={25}/></a></div>
  <div className="hx-footer-grid">
    <div className="hx-footer-brand"><a href="/" aria-label={name+" homepage"}><Brand /></a><p>{site["brand.description"]||"Independent software development and digital engineering. Websites, applications and custom systems built around your business."}</p>
      {email&&<FooterEmail email={email}/>}
      {[site["contact.phone"]].filter(Boolean).map(phone=><a key={phone} href={`tel:${phone.replace(/[^+\d]/g,"")}`}><Phone size={16}/>{phone}</a>)}
      <div className="hx-footer-social">{site["social.instagram"]&&<a href={site["social.instagram"]} aria-label="Instagram" target="_blank" rel="noopener noreferrer"><Instagram size={19}/></a>}{site["social.linkedin"]&&<a href={site["social.linkedin"]} aria-label="LinkedIn" target="_blank" rel="noopener noreferrer"><Linkedin size={19}/></a>}{site["social.facebook"]&&<a href={site["social.facebook"]} aria-label="Facebook" target="_blank" rel="noopener noreferrer"><Facebook size={19}/></a>}</div>
    </div>
    {serviceMenuGroups.map(group=><div className="hx-footer-links" key={group.id}><h3><a href={`/services/${group.id}`}>{group.title}</a></h3>{group.services.map(service=><a href={getServiceItemHref(service,group.id)} key={service}>{service}</a>)}</div>)}
  </div>
  <nav className="hx-footer-site-links" aria-label="Explore HavocX">{navigationLinks(site,"footer").map(link=><a href={link.href} key={link.href}>{link.label}</a>)}</nav>
  <div className="hx-footer-bottom"><span>© {new Date().getFullYear()} {name}. All rights reserved.</span><div><a href="/privacy-policy">Privacy Policy</a><a href="/terms-of-service">Terms of Service</a><a href="/editorial-policy">Editorial policy</a><AnalyticsSettingsButton/><BackToTop/></div></div>
 </div></footer>
}
export default AgencyFooter;
