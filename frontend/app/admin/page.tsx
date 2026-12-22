import { AdminShell } from "./AdminShell";
import { brandPackFiles } from "@/src/components/brand/assets";
import { getSiteSettings } from "@/src/lib/site";
import { SERVICE_ITEM_ROUTES } from "@/src/features/services/data/services";
import { requireAdminRole, saveSetting, uploadMedia, getAdminOverview } from "./actions";
export const dynamic = "force-dynamic";
export const metadata = { title: "Content Admin | HavocX", robots: { index: false, follow: false } };
const groups = {
  "Search and analytics": ["analytics.ga4", "search.bingVerification"],
  "Brand": ["brand.name", "brand.tagline", "brand.logoUrl", "brand.faviconUrl", "brand.ogImageUrl", "brand.description"],
  "Footer text": ["footer.heading", "footer.ctaLabel"],
  "Homepage": ["home.heroTitle", "home.heroDescription", "home.heroImageUrl", "home.heroVideoUrl"],
  "Contact": ["contact.email", "contact.phone", "contact.phoneSecondary"],
  "Legal pages": ["legal.lastUpdated", "legal.privacyBody", "legal.termsBody"],
  "Private checkout contacts": ["checkout.whatsappNumber"],
  "Social profiles": ["social.linkedin", "social.instagram", "social.facebook"],
  "Service page copy and images": [...new Set(Object.values(SERVICE_ITEM_ROUTES).map((route) => route.split("/").pop()).filter((slug): slug is string => Boolean(slug)))].flatMap((slug) => [`service.${slug}.title`, `service.${slug}.heroSubtitle`, `service.${slug}.shortDescription`, `service.${slug}.imageUrl`]),
};
export default async function Admin({searchParams}:{searchParams:Promise<{saved?:string;uploaded?:string}>}) {
  const role=await requireAdminRole("owner");
  const [settings,params] = await Promise.all([getSiteSettings(),searchParams]);
  let overview:Awaited<ReturnType<typeof getAdminOverview>>|null=null;try{overview=await getAdminOverview();}catch{}
  return <AdminShell role={role} active={"/admin"}>
    <header className="hx-admin-page-heading"><div><span className="hx-admin-kicker">Workspace / Overview</span><h1>Dashboard</h1><p>Manage projects, enquiries and the HavocX website.</p></div><a className="hx-admin-button" href="/admin/content?kind=project">Add a project</a></header>
    {params.saved==="1"&&<p role="status">Website setting saved.</p>}{params.uploaded==="1"&&<p role="status">Media saved.</p>}<section aria-label="CMS overview"><h2>Operations overview</h2>{overview?<div className="hx-admin-metrics">{[["Stored enquiries",overview.enquiries.reduce((sum,row)=>sum+row.count,0)],["New enquiries",overview.enquiries.find(row=>row.status==="new")?.count??0],["CMS guide records",overview.guideRecords],["Uploaded media",overview.mediaAssets],["Active staff accounts",overview.activeStaff]].map(([label,value])=><div key={label}><h3>{value}</h3><p>{label}</p></div>)}</div>:<p role="status">Database overview unavailable.</p>}{overview&&<section aria-labelledby="acquisition-heading"><h2 id="acquisition-heading">Enquiry sources</h2><p>Top 20 entry point, guide and planning tool combinations across stored requests. The qualified column includes current qualified, proposal and won statuses. These are submitted contexts, not verified organic traffic or conversion rates.</p>{overview.enquirySources.length?<table><thead><tr><th scope="col">Entry point</th><th scope="col">Guide or tool</th><th scope="col">Enquiries</th><th scope="col">Qualified or later</th><th scope="col">Won</th></tr></thead><tbody>{overview.enquirySources.map(row=><tr key={row.channel+":"+row.guide+":"+row.tool}><td>{row.channel==="quote"?"Quote form":row.channel==="assistant"?"Guided enquiry":"Unknown / older request"}</td><td>{row.tool==="website-scope-planner"?"Website development scope planner":row.tool==="spreadsheet-assessment"?"Spreadsheet replacement assessment":row.guide||"Not supplied"}</td><td>{row.count}</td><td>{row.qualified}</td><td>{row.won}</td></tr>)}</tbody></table>:<p>No enquiry records yet.</p>}</section>}<div className="hx-admin-quick-links"><a href="/admin/enquiries">Manage enquiries</a><a href="/admin/content?kind=project">Portfolio &amp; case studies</a><a href="/admin/guides">Development guides</a><a href="/admin/media">Media library</a></div><details className="hx-admin-disclosure"><summary>Backup and exports</summary><p><a href="/admin/export/content">Download content backup (JSON)</a></p><p><a href="/admin/export/enquiries">Download enquiry records (CSV)</a></p></details></section>
    <details className="hx-admin-disclosure"><summary>Approved brand assets</summary><p>Original logo, favicon, profile and platform artwork. Download the correct file for the intended platform.</p><div className="hx-admin-brand-grid">{brandPackFiles.map(asset=><a href={asset.url} download key={asset.url}><span className="hx-admin-brand-thumbnail"><img src={asset.url} alt="" loading="lazy"/></span><span>{asset.label}</span><small>Download ↓</small></a>)}</div></details>
    <details id="media" className="hx-admin-disclosure"><summary>Upload and place website media</summary>
      <h2>Upload approved brand and campaign media</h2>
      <p>JPEG/PNG/WebP images become compressed WebP. MP4/WebM videos are converted to WebM by the configured media provider. You must own the upload rights. Maximum 4 MB per upload.</p>
      <form action={uploadMedia} style={{ display: "grid", gap: 14, maxWidth: 560 }}>
        <label htmlFor="media-slot">Asset placement</label>
        <select id="media-slot" name="key" required style={{ color: "#0B0B0B", padding: 12 }}>
          <option value="brand.logoUrl">Company logo (use approved file only)</option>
          <option value="brand.faviconUrl">Favicon</option>
          <option value="brand.ogImageUrl">Social / Open Graph image</option>
          <option value="home.heroImageUrl">Homepage hero image</option>
          <option value="home.heroVideoUrl">Homepage hero video (WebM output)</option>
          {Object.entries(SERVICE_ITEM_ROUTES).map(([label, route]) => <option key={route} value={`service.${route.split("/").pop()}.imageUrl`}>{label} hero image</option>)}
        </select>
        <label htmlFor="media-file">File</label>
        <input id="media-file" type="file" name="file" accept="image/jpeg,image/png,image/webp,video/mp4,video/webm" required />
        <button type="submit" style={{ background: "#FF5200", color: "#0B0B0B", padding: 12 }}>Convert and publish</button>
      </form>
    </details>
    {Object.entries(groups).map(([group, keys]) => <details className="hx-admin-disclosure" key={group} id={group.toLowerCase().replaceAll(" ","-")}>
      <summary>{group}</summary>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(min(100%,260px),1fr))", gap: 16 }}>
        {keys.map(key => <form action={saveSetting} key={key} style={{ padding: 18, border: "1px solid #9A9A9A", borderRadius: 3, display: "grid", gap: 12 }}>
          <label htmlFor={key}>{key.split(".").slice(1).join(" / ").replace(/([a-z])([A-Z])/g,"$1 $2").replaceAll("-"," ").replace(/^./,c=>c.toUpperCase())}</label>
          <input type="hidden" name="key" value={key} />
          <textarea id={key} name="value" defaultValue={settings[key] ?? ""} rows={key.endsWith("Body") ? 14 : key.includes("Description") ? 4 : 2} maxLength={key.endsWith("Body") ? 12000 : 3000} style={{ padding: 10, color: "#0B0B0B", width: "100%" }} />
          <button type="submit" style={{ background: "#FF5200", color: "#0B0B0B", padding: 12 }}>Save</button>
        </form>)}
      </div>
    </details>)}
  </AdminShell>;
}
