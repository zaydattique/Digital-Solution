import { ServicePageHeader } from "@/src/features/services/components/ServicePageHeader";
import { AgencyFooter } from "@/src/components/layout/AgencyFooter";
import { ArrowUpRight } from "lucide-react";
import type { ReactNode } from "react";

export function EditorialPage({ label, title, intro, children }: { label: string; title: string; intro: string; children: ReactNode }) {
  return <div className="hx-subpage"><ServicePageHeader/><main>
    <section className="hx-subhero"><div className="hx-subcontainer"><span className="hx-subeyebrow">{label}</span><h1>{title}</h1><p>{intro}</p></div></section>
    {children}
    <section className="hx-subcta"><div className="hx-subcontainer"><h2>Have a project in mind?</h2><p>Tell us what you need to build and the constraints we should work within.</p><a href="/book-a-demo">Discuss your project <ArrowUpRight size={20}/></a></div></section>
  </main><AgencyFooter/></div>;
}
