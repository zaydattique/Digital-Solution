import {notFound} from "next/navigation";
import {requireAdminRole,listContentRecords} from "../../../actions";
import {backendAddress} from "@/src/lib/site";
import type {Guide} from "@/src/features/guides/data";
import type {ContentEntry} from "@/src/features/content/types";
import {EditorialPage} from "@/src/components/layout/EditorialPage";
export const metadata={title:"Private draft preview",robots:{index:false,follow:false,noarchive:true}};
type Section={heading:string;body:string};
function Preview({title,intro,sections,back,image,sources}:{title:string;intro:string;sections:readonly Section[];back:string;image?:string;sources?:readonly {label:string;url:string}[]}){return <><div className="hx-draft-notice"><span>Private draft preview · not published</span><a href={back}>Return to editor</a></div><EditorialPage label="CONTENT PREVIEW" title={title} intro={intro} art="document" reading><div className="hx-reading-content"><article className="hx-subcontainer hx-editorial-body hx-guide-article hx-draft-body">{image&&<img src={image} alt={title} width={960} height={540}/>}{sections.map((section,i)=><section key={i}>{section.heading&&<h2>{section.heading}</h2>}<p>{section.body}</p></section>)}{sources&&sources.length>0&&<section><h2>Further reading</h2><ul>{sources.map(source=><li key={source.url}><a href={source.url} rel="noopener noreferrer" target="_blank">{source.label}</a></li>)}</ul></section>}</article></div></EditorialPage></>}
export default async function DraftPreview({params}:{params:Promise<{kind:string;slug:string}>}){const {kind,slug}=await params;if(kind==="guide"){await requireAdminRole("owner","editor");const url=backendAddress("api/v1/guides/admin"),token=process.env.INTERNAL_CMS_TOKEN;if(!url||!token)notFound();const res=await fetch(url,{headers:{"X-Admin-Key":token},cache:"no-store",signal:AbortSignal.timeout(5000)});if(!res.ok)notFound();const data=await res.json() as {data:{slug:string;draft:Guide}[]};const guide=data.data.find(row=>row.slug===slug)?.draft;if(!guide)notFound();return <Preview title={guide.title} intro={guide.description} sections={guide.sections} sources={guide.sources} back={"/admin/guides?slug="+slug}/>;}
await requireAdminRole("owner");const rows=await listContentRecords();const entry:ContentEntry|null|undefined=rows.find(row=>row.kind===kind&&row.slug===slug)?.draft;if(!entry)notFound();const back="/admin/content?kind="+kind+"&slug="+slug;
switch(entry.kind){case "project":return <Preview title={entry.name} intro={entry.summary} sections={[{heading:"Scope of work",body:entry.scope},{heading:"Outcome",body:entry.outcome}].filter(section=>section.body)} image={entry.image} back={back}/>;
case "article":return <Preview title={entry.title} intro={entry.excerpt} sections={entry.sections} back={back}/>;
case "industry":return <Preview title={entry.title} intro={entry.description} sections={[]} back={back}/>;
case "team":return <Preview title={entry.name} intro={entry.role} image={entry.image} sections={[{heading:"Biography",body:entry.bio}]} back={back}/>;
case "testimonial":return <Preview title={entry.name} intro={entry.company} sections={[{heading:"Client feedback",body:entry.quote}]} back={back}/>;
case "faq":return <Preview title={entry.question} intro="" sections={[{heading:"Answer",body:entry.answer}]} back={back}/>;}
}
