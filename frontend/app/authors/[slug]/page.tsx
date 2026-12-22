import {notFound} from "next/navigation";
import {getPublishedTeam} from "@/src/features/content/collections";
import {EditorialPage} from "@/src/components/layout/EditorialPage";
import {pageMetadata} from "@/src/lib/seo";
type Props={params:Promise<{slug:string}>};
export async function generateMetadata({params}:Props){const {slug}=await params;const author=(await getPublishedTeam()).find(t=>t.slug===slug);return author?pageMetadata("/authors/"+slug,author.name+" | "+author.role,author.bio):{};}
export default async function Author({params}:Props){const {slug}=await params;const author=(await getPublishedTeam()).find(t=>t.slug===slug);if(!author)notFound();return <EditorialPage path={"/authors/"+slug} label="HAVOCX / AUTHORS" title={author.name} intro={author.role} art="document" reading><section className="hx-subcontainer hx-editorial-body">{author.image&&<img src={author.image} alt={author.name} width={480} height={480} loading="lazy"/>}<h2>Biography</h2><p>{author.bio}</p><a href="/insights">Development insights</a></section></EditorialPage>;}
