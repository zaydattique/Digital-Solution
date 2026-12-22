import {getPageEditorial} from "@/src/features/content/page-editorial-server";
import {PageEditorialContent} from "@/src/components/layout/PageEditorialContent";
import {AgencyFooter} from "@/src/components/layout/AgencyFooter";
import type { Metadata } from "next";
import { pageMetadata } from "@/src/lib/seo";
import BookDemoPage from "@/src/features/contact/components/BookDemoPage";
import { getPublishedGuides } from "@/src/features/guides/published";
import { parseAssessment, buildAssessment, spreadsheetGuide } from "@/src/features/tools/spreadsheet-assessment";
import { parseWebsiteScope, buildWebsiteScope, websiteService } from "@/src/features/tools/website-scope";
import { serviceMenuGroups } from "@/src/features/services/data/services";

export async function generateMetadata(): Promise<Metadata> { return pageMetadata("/book-a-demo", "Contact HavocX Agency | Discuss a Project", "Discuss a website, mobile app, custom software or systems integration project with HavocX Agency."); }


type ContactRouteProps = {
  searchParams: Promise<{ service?: string; focus?: string; from?: string; assessment?: string; team?: string; data?: string; approvals?: string; access?: string; integration?: string; goal?: string; pages?: string; content?: string; systems?: string; launch?: string; market?: string }>;
};

export default async function BookADemoRoute({ searchParams }: ContactRouteProps) {
  const params = await searchParams;
  const page=await getPageEditorial("/book-a-demo");
  const source = typeof params.from === "string" && /^[a-z0-9-]{1,110}$/.test(params.from)
    ? (await getPublishedGuides()).find(guide => guide.slug === params.from)
    : undefined;
  // A published guide is the authoritative initial context. The visitor can
  // still change the selected service in the form before submitting.
  const sourceGroup = source && serviceMenuGroups.find(item => item.services.includes(source.service));
  const group = sourceGroup || serviceMenuGroups.find(item => item.id === params.service);
  const focus = sourceGroup ? source!.service : group?.services.find(item => item === params.focus) ?? "";
  const assessment = source?.slug === spreadsheetGuide && params.assessment === "spreadsheet" ? parseAssessment(params) : null;
  const websiteScope = params.assessment === "website" ? parseWebsiteScope(params) : null;
  const initialMessage = websiteScope ? buildWebsiteScope(websiteScope).brief : assessment ? buildAssessment(assessment).brief : "";
  return <><BookDemoPage editorialContent={<PageEditorialContent page={page}/>} editorial={page?{h1:page.h1,intro:page.intro}:undefined} initialMessage={initialMessage} initialTool={websiteScope?"website-scope-planner":assessment?"spreadsheet-assessment":undefined} initialSource={websiteScope||assessment?"":source?.slug||""} initialMarket={websiteScope?(websiteScope.market==="US"?"US":"UK"):source?.market||"UK"} footer={<AgencyFooter/>} initialService={websiteScope?"Web & Development":group?.title ?? ""} initialSubService={websiteScope?websiteService(websiteScope):focus} /></>;
}
