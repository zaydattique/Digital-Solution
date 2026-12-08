import { redirect } from "next/navigation";
import { backendAddress } from "@/src/lib/site";
import { isAdminAuthenticated, logOut, saveEnquiry } from "../actions";

export const dynamic = "force-dynamic";
export const metadata = { title: "Enquiries | HavocX Admin", robots: { index: false, follow: false } };
type Enquiry = { id: number; name: string; email: string; phone: string; company: string; service: string; subService: string; message: string; createdAt: string; status:string; notes:string };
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
  if (!await isAdminAuthenticated()) redirect("/admin/login");
  const params = await searchParams;
  const q = typeof params.q === "string" ? params.q.trim().slice(0, 100) : "";
  const page = typeof params.page === "string" && /^\d{1,4}$/.test(params.page) ? Math.max(1, Number(params.page)) : 1;
  const status=typeof params.status==="string"&&statuses.includes(params.status)?params.status:"";
  const inbox = await getInbox(q, page,status);
  const href = (n: number) => "/admin/enquiries?" + new URLSearchParams({ q, page: String(n),status }).toString();
  return <main className="hx-admin-shell">
    <aside className="hx-admin-sidebar"><a className="hx-admin-wordmark" href="/admin">HavocX / Admin</a><nav aria-label="Administration"><a href="/admin">Overview & content</a><a href="/admin/enquiries" aria-current="page">Enquiries</a></nav><form action={logOut}><button type="submit">Sign out</button></form></aside>
    <div className="hx-admin-content"><h1>Website enquiries</h1><p>Manage stored project enquiries and internal follow-ups.</p>
      <form className="hx-admin-enquiry-form" action="/admin/enquiries" method="get"><label htmlFor="q">Search name, email, company or service</label><input id="q" name="q" defaultValue={q} maxLength={100}/><label>Status<select name="status" defaultValue={status}><option value="">All statuses</option>{statuses.map(s=><option key={s}>{s}</option>)}</select></label><button type="submit">Search</button></form>
      {params.saved==="1"&&<p role="status">Enquiry updated.</p>}{!inbox ? <p role="alert">The enquiry service is unavailable. Check the internal service configuration and try again.</p> : <>
        <p>{inbox.total} matching requests</p>
        {inbox.rows.length === 0 && <p>No requests on this page.</p>}
        {inbox.rows.map(item => <article className="hx-admin-enquiry" key={item.id}><h2>{item.name} / {item.company}</h2><dl><div><dt>Email</dt><dd>{item.email}</dd></div><div><dt>Phone</dt><dd>{item.phone || "Not supplied"}</dd></div><div><dt>Service</dt><dd>{item.service} / {item.subService}</dd></div><div><dt>Received</dt><dd>{new Date(item.createdAt).toISOString()}</dd></div></dl><p>{item.message}</p><form action={saveEnquiry} className="hx-admin-edit"><input type="hidden" name="id" value={item.id}/><label>Status<select name="status" defaultValue={item.status}>{statuses.map(s=><option key={s}>{s}</option>)}</select></label><label>Internal notes<textarea name="notes" defaultValue={item.notes} maxLength={4000} rows={4}/></label><button type="submit">Save enquiry</button></form></article>)}
        <nav className="hx-admin-pagination" aria-label="Enquiry pages">{page > 1 && <a href={href(page-1)}>Previous</a>}{page * inbox.size < inbox.total && <a href={href(page+1)}>Next</a>}</nav>
      </>}
    </div>
  </main>;
}
