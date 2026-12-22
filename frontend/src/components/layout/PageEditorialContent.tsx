import type {PageEditorial} from "@/src/features/content/page-editorial";
import {getPublishedTeam} from "@/src/features/content/collections";
import {absoluteUrl} from "@/src/lib/seo";
export async function PageEditorialContent({page}:{page:PageEditorial|undefined}){
 if(!page)return null;
 const author=page.author?(await getPublishedTeam()).find(t=>t.name===page.author):undefined;
 return <section className="hx-subcontainer hx-editorial-body">
 {page.image&&<figure><img src={page.image} alt={page.alt} width={1200} height={675} loading="lazy" decoding="async" style={{width:"100%",height:"auto"}}/>{page.caption&&<figcaption>{page.caption}{page.rights?" · "+page.rights:""}</figcaption>}</figure>}
 {page.sections.map((s,i)=><section key={i} className="hx-content-split hx-service-item"><h2>{s.heading}</h2><p style={{whiteSpace:"pre-wrap"}}>{s.body}</p></section>)}
 {page.faq.length>0&&<section><h2>Frequently asked questions</h2>{page.faq.map((f,i)=><details key={i}><summary>{f.question}</summary><p>{f.answer}</p></details>)}</section>}
 {page.sources.length>0&&<section><h2>Sources</h2><ul>{page.sources.map(s=><li key={s.url}><a href={s.url} rel="noopener noreferrer">{s.label}</a></li>)}</ul></section>}
 {page.links.length>0&&<nav aria-label="Related pages"><h2>Related pages</h2>{page.links.map(l=><p key={l.path}><a href={l.path}>{l.label}</a></p>)}</nav>}
 {page.author&&<aside><h2>Written by {author?<a href={"/authors/"+author.slug}>{page.author}</a>:page.author}</h2><p>{page.authorBio}</p></aside>}
 {page.updatedAt&&<p>Updated <time dateTime={page.updatedAt}>{page.updatedAt.slice(0,10)}</time></p>}
 </section>;
}
export function EditorialArticleSchema({page,path,title,description}:{page?:PageEditorial;path:string;title:string;description:string}){
 const data={"@context":"https://schema.org","@type":"Article","@id":absoluteUrl(path)+"#article",mainEntityOfPage:absoluteUrl(path),headline:page?.h1||title,description:page?.intro||description,author:page?.author?{"@type":"Person",name:page.author}:{"@type":"Organization",name:"HavocX Agency","@id":absoluteUrl("/#organization")},publisher:{"@id":absoluteUrl("/#organization")},...(page?.updatedAt?{dateModified:page.updatedAt}:{}),...(page?.image?{image:new URL(page.image,absoluteUrl("/")).toString()}:{}),...(page?.sources.length?{citation:page.sources.map(s=>s.url)}:{})};
 return <script type="application/ld+json" dangerouslySetInnerHTML={{__html:JSON.stringify(data).replace(/</g,"\\u003c")}}/>;
}
