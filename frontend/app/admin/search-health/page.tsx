import {AdminShell} from "../AdminShell";
import {requireAdminRole,getAnalyticsReport,saveSearchReview,listPageEditorialRecords} from "../actions";
import {basePagePaths,legacySearchPath} from "@/src/features/content/page-registry";
import {getPublishedGuides} from "@/src/features/guides/published";
import {getPublishedArticles,getPublishedIndustries,getPublishedProjects} from "@/src/features/content/collections";
import {getSiteSettings} from "@/src/lib/site";
import type {PageEditorialRow} from "@/src/features/content/page-editorial";
export const metadata={title:"Search health",robots:{index:false,follow:false}};
type Review={engine:string;path:string;query:string;result:string;checkedAt:string};
export default async function SearchHealth({searchParams}:{searchParams:Promise<{saved?:string}>}){
 const role=await requireAdminRole("owner");
 const [guides,articles,industries,projects,site,params]=await Promise.all([getPublishedGuides(),getPublishedArticles(),getPublishedIndustries(),getPublishedProjects(),getSiteSettings(),searchParams]);
 const paths=[...new Set([...basePagePaths,...guides.map(g=>"/guides/"+g.slug),...articles.map(a=>"/insights/"+a.slug),...industries.map(i=>"/industries/"+i.slug),...projects.map(p=>"/portfolio/"+p.slug)])];
 let rows:PageEditorialRow[]|null=null,report:Awaited<ReturnType<typeof getAnalyticsReport>>|null=null;
 try{rows=(await listPageEditorialRecords()).data.filter(r=>r.kind==="page");}catch{}
 try{report=await getAnalyticsReport();}catch{}
 const pages=(rows||[]).filter(r=>r.published&&!r.archived).map(r=>r.published!);
 const warnings:string[]=[];
 const titles=new Map<string,string>();
 for(const p of pages){
  if(p.noindex)warnings.push(p.path+" is excluded from the sitemap.");
  if(!paths.includes(p.path))warnings.push(p.path+" is outside the current public route list.");
  if(!p.title||!p.description)warnings.push(p.path+" uses fallback search metadata.");
  if(!p.sections.length&&!p.faq.length)warnings.push(p.path+" has no supplementary editorial sections.");
  if(p.image&&!p.alt)warnings.push(p.path+" has an image without alt text.");
  if(p.path.startsWith("/insights/")&&!p.sources.length)warnings.push(p.path+" has no editorial source links.");
  if(p.title){const prior=titles.get(p.title.toLowerCase());if(prior)warnings.push(p.path+" shares a search title with "+prior);titles.set(p.title.toLowerCase(),p.path);}
  for(const link of p.links)if(!paths.includes(link.path)||pages.some(x=>x.path===link.path&&x.noindex))warnings.push(p.path+" links to an unavailable or excluded page: "+link.path);
 }
 let reviews:Review[]=[];try{const value=JSON.parse(site["search.review"]||"[]");if(Array.isArray(value))reviews=value;}catch{}
 return <AdminShell role={role} active="/admin/search-health"><h1>Search health and analytics</h1>
 <section><h2>Publication review</h2><p>{paths.filter(p=>!legacySearchPath(p)).length} candidate public routes. {pages.length} published editorial overrides. Checks cover stored editorial fields and known routes.</p>
 {rows===null?<p role="alert">Content service unavailable.</p>:warnings.length?<ul>{warnings.map((w,i)=><li key={i}>{w}</li>)}</ul>:<p>No findings in published editorial overrides.</p>}
 <p><a href="/admin/editorial">Open page editor</a> · <a href="/admin/redirects">Manage redirects</a></p>
 <p>Run the public crawler after deployment to check HTTP status, canonical tags and links in rendered pages.</p></section>
 <section><h2>Website views and enquiries</h2><p>Consented page views are aggregated by day. Enquiries are actual stored submissions, with unknown attribution shown separately. Views exclude visitors who declined analytics.</p>
 {report?<><p>Since {report.since} UTC. Top 100 page and source combinations.</p><table><thead><tr><th>Page</th><th>Source</th><th>Views</th></tr></thead><tbody>{report.events.map(e=><tr key={e.path+e.source}><td>{e.path}</td><td>{e.source}</td><td>{e.count}</td></tr>)}</tbody></table><h3>Stored enquiries</h3><table><thead><tr><th>Source</th><th>Enquiries</th></tr></thead><tbody>{report.leads.map(e=><tr key={e.source}><td>{e.source}</td><td>{e.count}</td></tr>)}</tbody></table></>:<p role="alert">Analytics report unavailable.</p>}</section>
 <section><h2>Search and AI citation review</h2><p>Record manual observations from <a href="https://search.google.com/search-console/">Search Console</a>, <a href="https://www.bing.com/webmasters/">Bing Webmaster Tools</a> or an AI answer. Results are observations for the query and time recorded.</p>
 {params.saved&&<p role="status">Review saved.</p>}
 <form action={saveSearchReview} className="hx-admin-edit"><label>Engine<select name="engine"><option value="google">Google</option><option value="bing">Bing</option><option value="ai">AI answer</option></select></label><label>Page<select name="path">{paths.map(p=><option key={p}>{p}</option>)}</select></label><label>Query<input name="query" maxLength={140} required/></label><label>Observation<select name="result"><option value="seen">Seen</option><option value="not-seen">Not seen</option><option value="inconclusive">Inconclusive</option></select></label><button>Save observation</button></form>
 <ul>{reviews.map((r,i)=><li key={i}>{r.checkedAt.slice(0,10)} · {r.engine} · {r.path} · {r.query} · {r.result}</li>)}</ul></section>
 </AdminShell>;
}
