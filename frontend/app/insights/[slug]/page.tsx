import { redirectRetiredPath } from "@/src/features/content/redirect-server";
import { notFound } from "next/navigation";
import { EditorialPage } from "@/src/components/layout/EditorialPage";
import { pageMetadata } from "@/src/lib/seo";
import { getPublishedArticles } from "@/src/features/content/collections";
type Props={params:Promise<{slug:string}>};
export async function generateMetadata({params}:Props){const {slug}=await params;const article=(await getPublishedArticles()).find(a=>a.slug===slug);return article?pageMetadata("/insights/"+article.slug,article.title,article.excerpt):{};}
export default async function Insight({params}:Props){const {slug}=await params;const article=(await getPublishedArticles()).find(a=>a.slug===slug);if(!article){await redirectRetiredPath("/insights/"+slug);notFound();}return <EditorialPage label="FIELD NOTES / DEVELOPMENT" title={article.title} intro={article.excerpt}><article className="hx-subcontainer hx-editorial-body">{article.sections.map(section=><section key={section.heading} className="hx-content-split hx-service-item"><h2>{section.heading}</h2><p>{section.body}</p></section>)}<a className="hx-text-link" href="/insights">All insights ↗</a></article></EditorialPage>;}
