import { brandPackFiles } from "@/src/components/brand/assets";
import { getSiteSettings } from "@/src/lib/site";
import { SERVICE_ITEM_ROUTES } from "@/src/features/services/data/services";
import { requireAdminRole, logOut, saveSetting, uploadMedia, getAdminOverview } from "./actions";
export const dynamic = "force-dynamic";
export const metadata = { title: "Content Admin | HavocX", robots: { index: false, follow: false } };
const groups = {
  "Brand": ["brand.name", "brand.tagline", "brand.logoUrl", "brand.faviconUrl", "brand.ogImageUrl", "brand.description"],
  "Footer text": ["footer.heading", "footer.ctaLabel"],
  "Homepage": ["home.heroTitle", "home.heroDescription", "home.heroImageUrl", "home.heroVideoUrl"],
  "Featured projects": ["project.1.approved","project.2.approved","project.3.approved","project.1.title","project.1.imageUrl","project.1.href","project.1.discipline","project.2.title","project.2.imageUrl","project.2.href","project.2.discipline","project.3.title","project.3.imageUrl","project.3.href","project.3.discipline"],
  "Case studies": [1,2,3].flatMap(id=>[`project.${id}.summary`,`project.${id}.scope`,`project.${id}.outcome`]),
  "Contact": ["contact.email", "contact.phone", "contact.phoneSecondary", "contact.formSubmitRecipient"],
  "Legal pages": ["legal.lastUpdated", "legal.privacyBody", "legal.termsBody"],
  "Private checkout contacts": ["checkout.whatsappNumber"],
  "Social profiles": ["social.linkedin", "social.instagram", "social.facebook", "social.website"],
  "Service page copy and images": [...new Set(Object.values(SERVICE_ITEM_ROUTES).map((route) => route.split("/").pop()).filter((slug): slug is string => Boolean(slug)))].flatMap((slug) => [`service.${slug}.title`, `service.${slug}.heroSubtitle`, `service.${slug}.shortDescription`, `service.${slug}.imageUrl`]),
};
export default async function Admin() {
  await requireAdminRole("owner");
  const settings = await getSiteSettings();
  let overview:Awaited<ReturnType<typeof getAdminOverview>>|null=null;try{overview=await getAdminOverview();}catch{}
  return <main className="hx-admin-shell"><aside className="hx-admin-sidebar"><a href="/admin" className="hx-admin-wordmark">HavocX / Admin</a><nav aria-label="Administration"><a href="/admin">Overview</a><a href="/admin/enquiries">Enquiries</a><a href="/admin/audit">Audit log</a><a href="/admin/accounts">Accounts</a><a href="/admin/guides">Development guides</a><a href="/admin/content?kind=project">Portfolio &amp; case studies</a><a href="/admin/content?kind=article">Insights</a><a href="/admin/content?kind=industry">Industries</a><a href="/admin/content?kind=team">Team</a><a href="/admin/content?kind=testimonial">Testimonials</a><a href="/admin/content?kind=faq">FAQs</a><a href="/admin/navigation">Navigation &amp; footer</a><a href="/admin/seo">Search metadata</a><a href="/admin/media">Media library</a><a href="/admin/revisions">Revision history</a><a href="#media">Media uploads</a>{Object.keys(groups).map(group=><a key={group} href={"#"+group.toLowerCase().replaceAll(" ","-")}>{group}</a>)}</nav><a href="/">View website</a></aside><div className="hx-admin-content">
    <header style={{ display: "flex", justifyContent: "space-between", gap: 16 }}>
      <div><h1>HavocX content manager</h1><p>Changes are stored in PostgreSQL and shown across the public site.</p></div>
      <form action={logOut}><button type="submit">Sign out</button></form>
    </header>
    <section aria-label="CMS overview"><h2>Operations overview</h2>{overview?<div className="hx-admin-brand-grid">{[["Stored enquiries",overview.enquiries.reduce((sum,row)=>sum+row.count,0)],["New enquiries",overview.enquiries.find(row=>row.status==="new")?.count??0],["CMS guide records",overview.guideRecords],["Uploaded media",overview.mediaAssets],["Active staff accounts",overview.activeStaff]].map(([label,value])=><div key={label}><h3>{value}</h3><p>{label}</p></div>)}</div>:<p role="status">Database overview unavailable.</p>}<p><a href="/admin/export/content">Download content backup (JSON)</a></p><p><a href="/admin/export/enquiries">Download enquiry records (CSV)</a></p></section>
    <section aria-labelledby="brand-pack-title" className="hx-admin-brand-pack"><h2 id="brand-pack-title">Approved brand assets</h2><p>Original logo, favicon, profile and platform artwork. Download the correct file for the intended platform.</p><div className="hx-admin-brand-grid">{brandPackFiles.map(asset=><a href={asset.url} download key={asset.url}><span className="hx-admin-brand-thumbnail">{/* eslint-disable-next-line @next/next/no-img-element */}<img src={asset.url} alt="" loading="lazy"/></span><span>{asset.label}</span><small>Download ↓</small></a>)}</div></section>
    <section id="media" aria-label="Media uploads" style={{ marginTop: 40, padding: 20, border: "1px solid #9A9A9A", borderRadius: 14 }}>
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
    </section>
    {Object.entries(groups).map(([group, keys]) => <section key={group} id={group.toLowerCase().replaceAll(" ","-")} aria-label={group} style={{ marginTop: 40 }}>
      <h2>{group}</h2>{group === "Contact" && <p>For FormSubmit, set the approved email or activated form token. The environment setting takes precedence. Email delivery must be activated and tested separately.</p>}{group === "Featured projects" && <p>Existing projects are published by default. Set approval to false to hide a project. Use genuine project artwork or leave the image field empty.</p>}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(260px,1fr))", gap: 16 }}>
        {keys.map(key => <form action={saveSetting} key={key} style={{ padding: 18, border: "1px solid #9A9A9A", borderRadius: 12, display: "grid", gap: 12 }}>
          <label htmlFor={key}>{key}</label>
          <input type="hidden" name="key" value={key} />
          <textarea id={key} name="value" defaultValue={settings[key] ?? ""} rows={key.endsWith("Body") ? 14 : key.includes("Description") ? 4 : 2} maxLength={key.endsWith("Body") ? 12000 : 3000} style={{ padding: 10, color: "#0B0B0B", width: "100%" }} />
          <button type="submit" style={{ background: "#FF5200", color: "#0B0B0B", padding: 12 }}>Save</button>
        </form>)}
      </div>
    </section>)}
  </div></main>;
}
