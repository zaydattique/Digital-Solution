import type { ReactNode } from "react";
import { brandAssets } from "@/src/components/brand/assets";
import { logOut } from "./actions";
import { AdminNavigation } from "./AdminNavigation";
import { siteOrigin } from "@/src/lib/seo";

type Role = "owner" | "editor" | "sales";
type NavItem = { href: string; label: string; roles: Role[] };
const owner: Role[] = ["owner"];
const groups: {label:string;items:NavItem[]}[] = [
  {label:"Workspace",items:[
    {href:"/admin",label:"Overview",roles:owner},
    {href:"/admin/enquiries",label:"Enquiries",roles:["owner","sales"]},
    {href:"/admin/content?kind=project",label:"Portfolio & case studies",roles:owner},
    {href:"/admin/guides",label:"Development guides",roles:["owner","editor"]},
  ]},
  {label:"Website content",items:[
    {href:"/admin/content?kind=article",label:"Insights",roles:owner},
    {href:"/admin/content?kind=industry",label:"Industries",roles:owner},
    {href:"/admin/services",label:"Services",roles:owner},
    {href:"/admin/pages",label:"Page copy",roles:owner},
    {href:"/admin/editorial",label:"Page editorial & preview",roles:owner},
    {href:"/admin/navigation",label:"Navigation & footer",roles:owner},
    {href:"/admin/content?kind=team",label:"Team",roles:owner},
    {href:"/admin/content?kind=testimonial",label:"Testimonials",roles:owner},
    {href:"/admin/content?kind=faq",label:"FAQs",roles:owner},
    {href:"/admin/media",label:"Media library",roles:owner},
  ]},
  {label:"Search & administration",items:[
    {href:"/admin/seo",label:"Search metadata",roles:owner},
    {href:"/admin/search-health",label:"Search health & analytics",roles:owner},
    {href:"/admin/redirects",label:"Redirects",roles:owner},
    {href:"/admin/revisions",label:"Revisions",roles:owner},
    {href:"/admin/accounts",label:"Accounts",roles:owner},
    {href:"/admin/audit",label:"Audit log",roles:owner},
  ]},
];

export function AdminShell({role,active,children}:{role:Role;active:string;children:ReactNode}){
  const navigation=groups.map(group=>({...group,items:group.items.filter(item=>item.roles.includes(role))})).filter(group=>group.items.length);
  const current=navigation.flatMap(group=>group.items).find(item=>item.href===active)?.label||"Workspace";
  return <div className="hx-admin-shell">
    <aside className="hx-admin-sidebar">
      <a className="hx-admin-skip" href="#admin-main">Skip to workspace</a>
      <a className="hx-admin-wordmark" href={role==="owner"?"/admin":role==="editor"?"/admin/guides":"/admin/enquiries"}>
        <img src={brandAssets.logoDark} alt="HavocX Agency" width={142}/><span>ADMINISTRATION</span>
      </a>
      <AdminNavigation>
        {navigation.map(group=><section key={group.label}><h2>{group.label}</h2>{group.items.map(item=><a href={item.href} key={item.href} aria-current={item.href===active?"page":undefined}>{item.label}</a>)}</section>)}
      </AdminNavigation>
      <div className="hx-admin-sidebar-footer"><a href={siteOrigin} target="_blank" rel="noopener noreferrer">View website ↗</a><form action={logOut}><button type="submit">Sign out</button></form></div>
    </aside>
    <div className="hx-admin-main">
      <header className="hx-admin-topbar"><span>Workspace / {current}</span><span className="hx-admin-role">{role}</span></header>
      <main className="hx-admin-content" id="admin-main" tabIndex={-1}>{children}</main>
    </div>
  </div>;
}
