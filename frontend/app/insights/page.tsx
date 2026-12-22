import {copy} from "@/src/features/content/page-copy";
import {getSiteSettings} from "@/src/lib/site";
import { EditorialPage } from "@/src/components/layout/EditorialPage";
import { pageMetadata } from "@/src/lib/seo";
import { getPublishedArticles } from "@/src/features/content/collections";
export async function generateMetadata(){return pageMetadata("/insights","Development Insights","Practical guidance on planning software projects, building reliable websites and preparing for launch.");}
export default async function Insights(){const site=await getSiteSettings();const c=(key:string,fallback:string)=>copy(site,"insights",key,fallback);const articles=await getPublishedArticles();return <EditorialPage path="/insights" label="07 / FIELD NOTES" title={c("title","Engineering insights.")} intro={c("intro","Practical notes on planning, developing and operating digital systems.")}><section className="hx-subcontainer hx-editorial-body">{articles.map((article,i)=><a className="hx-capability" href={`/insights/${article.slug}`} key={article.slug}><span>{String(i+1).padStart(2,"0")}</span><div><h3>{article.title}</h3><p>{article.excerpt}</p></div><span aria-hidden="true">↗</span></a>)}</section></EditorialPage>;}
