import {PageBreadcrumbs} from "./PageBreadcrumbs";
import { ServicePageHeader } from "@/src/features/services/components/ServicePageHeader";
import { AgencyFooter } from "@/src/components/layout/AgencyFooter";
import { ArrowUpRight } from "lucide-react";
import { EngineeringArt, type ArtKind } from "./EngineeringArt";
import type { ReactNode } from "react";
import {getPageEditorial} from "@/src/features/content/page-editorial-server";
import {PageEditorialContent} from "./PageEditorialContent";

export async function EditorialPage({ label, title, intro, children, art, reading = false, path }: { label: string; title: string; intro: string; children: ReactNode; art?: ArtKind; reading?: boolean; path?:string }) {
  const page=path?await getPageEditorial(path):undefined;
  return <div className={reading ? "hx-subpage hx-reading-page" : "hx-subpage"}><ServicePageHeader/><main>
    <section className={reading ? "hx-subhero hx-reading-hero" : "hx-subhero"}><div className="hx-subcontainer hx-hero-grid"><div className="hx-hero-copy">{label&&<span className="hx-subeyebrow">{label}</span>}<h1>{page?.h1||title}</h1><p>{page?.intro||intro}</p>{!reading&&<a className="hx-secondary-action" href="/book-a-demo">Discuss your project <ArrowUpRight size={18}/></a>}</div><EngineeringArt kind={art || (label.includes("DELIVERY") ? "process" : label.includes("FOUNDATIONS") ? "data" : label.includes("SELECTED WORK") ? "web" : label.includes("APPLICATIONS") ? "network" : label.includes("FIELD NOTES") || label.includes("GUIDE") ? "document" : "system")}/></div></section>
    {path&&!path.startsWith("/guides/")&&<div className="hx-subcontainer"><PageBreadcrumbs path={path} title={page?.h1||title}/></div>}
    <PageEditorialContent page={page}/>{children}
  </main><AgencyFooter/></div>;
}
