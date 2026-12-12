import type { EnquiryContext } from "@/src/lib/api/contact";
import { AdminShell } from "../AdminShell";
import { backendAddress } from "@/src/lib/site";
import { requireAdminRole, saveEnquiry } from "../actions";

export const dynamic = "force-dynamic";
export const metadata = { title: "Enquiries | HavocX Admin", robots: { index: false, follow: false } };
type Enquiry = { id: number; name: string; email: string; phone: string; company: string; service: string; subService: string; message: string; createdAt: string; context?:EnquiryContext|null; status:string; notes:string };
type Inbox = { rows: Enquiry[]; total: number; page: number; size: number };

const statuses=["new","contacted","qualified","proposal","won","lost","closed"];
async function getInbox(q: string, page: number,status:string): Promise<Inbox | null> {
  const endpoint = backendAddress("api/v1/enquiries");
  const token = process.env.INTERNAL_CMS_TOKEN;
  if (!endpoint || !token) return null;
  const url = new URL(endpoint);
  url.searchParams.set("q", q);
  url.searchParams.set("page", String(page));
  url.searchParams.set("status",status);
  try {
    const response = await fetch(url, { headers: { "X-Admin-Key": token }, cache: "no-store", signal: AbortSignal.timeout(5000) });
    if (!response.ok) return null;
    const result = await response.json() as { success: boolean; data?: Inbox };
    return result.success && result.data && Array.isArray(result.data.rows) ? result.data : null;
  } catch { return null; }
}

export default async function Enquiries({ searchParams }: { searchParams: Promise<{ q?: string; page?: string;status?:string;saved?:string }>  }) {
  const role=await requireAdminRole("owner","sales");
  const params = await searchParams;
  const q = typeof params.q === "string" ? params.q.trim().slice(0, 100) : "";
  const page = typeof params.page === "string" && /^\d{1,4}$/.test(params.page) ? Math.max(1, Number(params.page)) : 1;
  const status=typeof params.status==="string"&&statuses.includes(params.status)?params.status:"";
  const inbox = await getInbox(q, page,status);
  const href = (n: number) => "/admin/enquiries?" + new URLSearchParams({ q, page: String(n),status }).toString();
  return <AdminShell role={role} active={"/admin/enquiries"}><header className="hx-admin-page-heading"><div><span className="hx-admin-kicker">Operations / Inbox</span><h1>Enquiries</h1><p>Manage project requests and follow-ups.</p></div><a className="hx-admin-button hx-admin-button-secondary" href="/admin/export/enquiries">Export CSV</a></header>
      <form className="hx-admin-enquiry-form" action="/admin/enquiries" method="get"><label htmlFor="q">Search enquiries<input id="q" name="q" defaultValue={q} maxLength={100} placeholder="Name, email, company or service"/></label><label>Status<select name="status" defaultValue={status}><option value="">All statuses</option>{statuses.map(s=><option key={s}>{s}</option>)}</select></label><button type="submit">Search</button></form>
      {params.saved==="1"&&<p role="status">Enquiry updated.</p>}{!inbox ? <p role="alert">The enquiry service is unavailable. Check the internal service configuration and try again.</p> : <>
        <p>{inbox.total} matching requests</p>
        {inbox.rows.length === 0 && <section className="hx-admin-empty"><h2>{q||status?"No matching enquiries":"No enquiries yet"}</h2><p>{q||status?"Try clearing the search or status filter.":"New requests submitted through your website will appear here."}</p>{(q||status)&&<a href="/admin/enquiries">Clear filters</a>}</section>}
        {inbox.rows.map(item => <article className="hx-admin-enquiry" key={item.id}><h2>{item.name} / {item.company}</h2><dl><div><dt>Email</dt><dd>{item.email}</dd></div><div><dt>Phone</dt><dd>{item.phone || "Not supplied"}</dd></div><div><dt>Service</dt><dd>{item.service} / {item.subService}</dd></div><div><dt>Received</dt><dd>{new Intl.DateTimeFormat("en-GB",{dateStyle:"medium",timeStyle:"short",timeZone:"UTC"}).format(new Date(item.createdAt))+" UTC"}</dd></div>{item.context&&<><div><dt>Entry point</dt><dd>{item.context.channel==="quote"?"Quote form":"Guided enquiry"}</dd></div><div><dt>Originating guide</dt><dd>{item.context.guide||"Not supplied"}{item.context.guideMarket?" / "+item.context.guideMarket:""}</dd></div>{item.context.tool&&<div><dt>Planning tool</dt><dd>{item.context.tool==="build-buy-assessment"?"Build vs buy software assessment":item.context.tool==="website-scope-planner"?"Website development scope planner":"Spreadsheet replacement assessment"}</dd></div>}<div><dt>Phone country selection</dt><dd>{item.context.country||"Not supplied"}</dd></div><div><dt>Budget</dt><dd>{[item.context.currency,item.context.budget].filter(Boolean).join(" ")||"Not supplied"}</dd></div><div><dt>Timeline</dt><dd>{item.context.timeline||"Not supplied"}</dd></div></>}</dl><p>{item.message}</p><form action={saveEnquiry} className="hx-admin-edit"><input type="hidden" name="id" value={item.id}/><label>Status<select name="status" defaultValue={item.status}>{statuses.map(s=><option key={s}>{s}</option>)}</select></label><label>Internal notes<textarea name="notes" defaultValue={item.notes} maxLength={4000} rows={4}/></label><button type="submit">Save enquiry</button></form></article>)}
        <nav className="hx-admin-pagination" aria-label="Enquiry pages">{page > 1 && <a href={href(page-1)}>Previous</a>}{page * inbox.size < inbox.total && <a href={href(page+1)}>Next</a>}</nav>
      </>}
    </AdminShell>;
}
