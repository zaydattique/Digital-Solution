import {AdminShell} from "../AdminShell";
import {requireAdminRole,listPageEditorialRecords,savePageEditorial} from "../actions";
import {basePagePaths} from "@/src/features/content/page-registry";
import {getPublishedGuides} from "@/src/features/guides/published";
import {getPublishedArticles,getPublishedIndustries,getPublishedProjects,getPublishedTeam} from "@/src/features/content/collections";
import type {PageEditorial,PageEditorialRow} from "@/src/features/content/page-editorial";
import {PageEditorialContent} from "@/src/components/layout/PageEditorialContent";
export const metadata={title:"Page editorial",robots:{index:false,follow:false,noarchive:true}};
export default async function PageEditor({searchParams}:{searchParams:Promise<{path?:string;preview?:string;saved?:string}>}){
 const role=await requireAdminRole("owner");
 const [params,guides,articles,industries,projects,team]=await Promise.all([searchParams,getPublishedGuides(),getPublishedArticles(),getPublishedIndustries(),getPublishedProjects(),getPublishedTeam()]);
 const paths=[...new Set([...basePagePaths,...team.map(t=>"/authors/"+t.slug),...guides.map(g=>"/guides/"+g.slug),...articles.map(a=>"/insights/"+a.slug),...industries.map(i=>"/industries/"+i.slug),...projects.map(p=>"/portfolio/"+p.slug)])];
 let rows:PageEditorialRow[]|null=null;try{rows=(await listPageEditorialRecords()).data.filter(r=>r.kind==="page");}catch{}
 const path=params.path&&paths.includes(params.path)?params.path:"/";
 const row=rows?.find(r=>r.slug===path);
 const fallback:PageEditorial={path,title:"",description:"",h1:"",intro:"",sections:[],faq:[],sources:[],links:[],author:"",authorBio:"",image:"",alt:"",caption:"",rights:"",noindex:false};
 const page=row?.draft||row?.published||fallback;
 const field=(name:keyof PageEditorial,label:string,max:number,long=false,required=false)=> <label>{label}{long?<textarea name={name} defaultValue={String(page[name]||"")} maxLength={max} rows={4} required={required}/>:<input name={name} defaultValue={String(page[name]||"")} maxLength={max} required={required}/>}</label>;
 return <AdminShell role={role} active="/admin/editorial"><h1>Page editorial</h1>
 <p>Draft supplementary content and search settings for existing public routes. Publishing updates the page, metadata and sitemap together. The canonical URL remains the page’s own public address.</p>
 <form method="get" className="hx-admin-edit"><label>Public page<select name="path" defaultValue={path}>{paths.map(p=><option key={p}>{p}</option>)}</select></label><button>Open page</button></form>
 {params.saved&&<p role="status">Page operation saved.</p>}
 {rows===null&&<p role="alert">Content service unavailable. Editing is disabled.</p>}
 {params.preview&&row?.draft&&<section className="hx-draft-notice"><h2>Private draft preview</h2><h3>{page.h1}</h3><p>{page.intro}</p><PageEditorialContent page={page}/><a href={"/admin/editorial?path="+encodeURIComponent(path)}>Return to editor</a></section>}
 <form action={savePageEditorial} className="hx-admin-edit"><fieldset disabled={rows===null}>
 <input type="hidden" name="path" value={path}/><input type="hidden" name="version" value={row?.updatedAt||""}/>
 {field("title","Search title",75)}{field("description","Search description",180,true)}
 {field("h1","Page heading",150,false,true)}{field("intro","Introduction",1200,true,true)}
 <h2>Additional sections</h2>{Array.from({length:8},(_,i)=>page.sections[i]||{heading:"",body:""}).map((s,i)=><fieldset key={i} className="hx-admin-section-edit"><legend>Section {i+1}</legend><label>Heading<input name="heading" defaultValue={s.heading} maxLength={180}/></label><label>Body<textarea name="body" defaultValue={s.body} maxLength={7000} rows={5}/></label></fieldset>)}
 <h2>FAQs</h2>{Array.from({length:12},(_,i)=>page.faq[i]||{question:"",answer:""}).map((s,i)=><fieldset key={i} className="hx-admin-section-edit"><legend>FAQ {i+1}</legend><label>Question<input name="question" defaultValue={s.question} maxLength={200}/></label><label>Answer<textarea name="answer" defaultValue={s.answer} maxLength={2000}/></label></fieldset>)}
 <h2>Sources and related pages</h2>{Array.from({length:8},(_,i)=>page.sources[i]||{label:"",url:""}).map((s,i)=><fieldset key={i} className="hx-admin-section-edit"><legend>Source {i+1}</legend><label>Label<input name="sourceLabel" defaultValue={s.label} maxLength={180}/></label><label>HTTPS URL<input name="sourceUrl" defaultValue={s.url} maxLength={1500}/></label></fieldset>)}
 {Array.from({length:12},(_,i)=>page.links[i]||{label:"",path:""}).map((s,i)=><fieldset key={i} className="hx-admin-section-edit"><legend>Related link {i+1}</legend><label>Label<input name="linkLabel" defaultValue={s.label} maxLength={120}/></label><label>Public path<input name="linkPath" defaultValue={s.path} maxLength={160}/></label></fieldset>)}
 <h2>Author and media</h2>{field("author","Verified author name",100)}{field("authorBio","Author biography",1500,true)}{field("image","Image URL or approved asset path",1500)}{field("alt","Image alternative text",250)}{field("caption","Caption",500)}{field("rights","Source and rights",500)}
 <label><input type="checkbox" name="noindex" defaultChecked={page.noindex}/> Exclude this page from search indexing and sitemap</label>
 <button name="intent" value="draft">Save draft</button>
 </fieldset></form>
 {row?.draft&&<p><a href={"/admin/editorial?path="+encodeURIComponent(path)+"&preview=1"}>Preview saved draft</a></p>}
 {row&&<form action={savePageEditorial} className="hx-admin-edit"><input type="hidden" name="path" value={path}/><input type="hidden" name="version" value={row.updatedAt}/>{row.draft&&<button name="intent" value="publish">Publish saved draft</button>}<button name="intent" value="discard">Discard unpublished edits</button><button name="intent" value="reset">Remove editorial override</button></form>}
 <p><a href={path}>View public page</a></p></AdminShell>;
}
