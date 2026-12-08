import { ServicePageHeader } from "@/src/features/services/components/ServicePageHeader";
import { AgencyFooter } from "@/src/components/layout/AgencyFooter";
import { ArrowUpRight } from "lucide-react";
import { EngineeringArt, type ArtKind } from "./EngineeringArt";
import type { ReactNode } from "react";

export function EditorialPage({ label, title, intro, children, art }: { label: string; title: string; intro: string; children: ReactNode; art?: ArtKind }) {
  return <div className="hx-subpage"><ServicePageHeader/><main>
    <section className="hx-subhero"><div className="hx-subcontainer hx-hero-grid"><div className="hx-hero-copy"><span className="hx-subeyebrow">{label}</span><h1>{title}</h1><p>{intro}</p><a className="hx-secondary-action" href="/book-a-demo">Discuss your project <ArrowUpRight size={18}/></a></div><EngineeringArt kind={art || (label.includes("DELIVERY") ? "process" : label.includes("FOUNDATIONS") ? "data" : label.includes("SELECTED WORK") ? "web" : label.includes("APPLICATIONS") ? "network" : label.includes("FIELD NOTES") || label.includes("GUIDE") ? "document" : "system")}/></div></section>
    {children}
    <section className="hx-subcta"><div className="hx-subcontainer"><h2>Have a project in mind?</h2><p>Tell us what you need to build and the constraints we should work within.</p><a href="/book-a-demo">Discuss your project <ArrowUpRight size={20}/></a></div></section>
  </main><AgencyFooter/></div>;
}
