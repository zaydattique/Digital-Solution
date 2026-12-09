import "server-only";
import {getSiteSettings} from "@/src/lib/site";
import {getProjects,type Project} from "@/src/features/projects/data";
import {articles} from "@/src/features/insights/data";
import {getPublishedContent} from "./published";
import {mergeContent,type ProjectEntry,type ArticleEntry,type IndustryEntry,type TeamEntry,type TestimonialEntry,type FaqEntry,type ContentEntry} from "./types";
export const defaultIndustries:IndustryEntry[]=[
{kind:"industry",slug:"retail-ecommerce",title:"Retail and e-commerce",description:"Catalogue management, checkout, orders, fulfilment and stock visibility."},
{kind:"industry",slug:"healthcare-clinics",title:"Healthcare and clinics",description:"Accessible informational websites, appointment journeys and secure integrations; regulated data requirements need separate assessment."},
{kind:"industry",slug:"hospitality",title:"Hospitality",description:"Menus, ordering journeys, reservations and operational integrations."},
{kind:"industry",slug:"local-services",title:"Local service businesses",description:"Service information, enquiry forms, scheduling, customer portals and quotation workflows."},
{kind:"industry",slug:"internal-operations",title:"Internal operations",description:"CRM, inventory, administrative approvals and reporting across teams."}
];
export async function getDefaultContent():Promise<ContentEntry[]>{const projects=getProjects(await getSiteSettings()).map((p):ProjectEntry=>({kind:"project",slug:p.slug,name:p.name,discipline:p.discipline,image:p.image,href:p.href,summary:p.summary,scope:p.scope,outcome:p.outcome}));return [...projects,...articles.map((a):ArticleEntry=>({...a,kind:"article"})),...defaultIndustries];}
export async function getPublishedProjects():Promise<Project[]>{const [site,rows]=await Promise.all([getSiteSettings(),getPublishedContent()]);const defaults=getProjects(site).map(({id,...p}):ProjectEntry=>({...p,kind:"project"}));return mergeContent<ProjectEntry>("project",defaults,rows).map((p,index)=>({...p,id:index+1}));}
export async function getPublishedArticles(){return mergeContent<ArticleEntry>("article",articles.map(a=>({...a,kind:"article"})),await getPublishedContent());}
export async function getPublishedIndustries(){return mergeContent<IndustryEntry>("industry",defaultIndustries,await getPublishedContent());}
export async function getPublishedTeam(){return mergeContent<TeamEntry>("team",[],await getPublishedContent());}
export async function getPublishedTestimonials(){return mergeContent<TestimonialEntry>("testimonial",[],await getPublishedContent()).filter(item=>item.consent);}
export async function getPublishedFaqs(){return mergeContent<FaqEntry>("faq",[],await getPublishedContent());}
