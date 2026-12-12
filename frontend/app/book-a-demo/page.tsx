import {AgencyFooter} from "@/src/components/layout/AgencyFooter";
import type { Metadata } from "next";
import { pageMetadata } from "@/src/lib/seo";
import BookDemoPage from "@/src/features/contact/components/BookDemoPage";
import { getPublishedGuides } from "@/src/features/guides/published";
import { parseAssessment, buildAssessment, spreadsheetGuide } from "@/src/features/tools/spreadsheet-assessment";
import { parseWebsiteScope, buildWebsiteScope, websiteService } from "@/src/features/tools/website-scope";
import { parseBuildBuy, buildBuyBrief } from "@/src/features/tools/build-buy";
import { serviceMenuGroups } from "@/src/features/services/data/services";

export async function generateMetadata(): Promise<Metadata> { return pageMetadata("/book-a-demo", "Contact HavocX Agency | Discuss a Project", "Discuss a website, mobile app, custom software or systems integration project with HavocX Agency."); }


type ContactRouteProps = {
  searchParams: Promise<{ service?: string; focus?: string; from?: string; assessment?: string; team?: string; data?: string; approvals?: string; access?: string; integration?: string; goal?: string; pages?: string; content?: string; systems?: string; launch?: string; market?: string; fit?: string; control?: string; connections?: string; timing?: string; support?: string; economics?: string }>;
};

export default async function BookADemoRoute({ searchParams }: ContactRouteProps) {
  const params = await searchParams;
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
  const buildBuy = params.assessment === "build-buy" ? parseBuildBuy(params) : null;
  const initialMessage = buildBuy ? buildBuyBrief(buildBuy).brief : websiteScope ? buildWebsiteScope(websiteScope).brief : assessment ? buildAssessment(assessment).brief : "";
  return <BookDemoPage initialMessage={initialMessage} initialTool={buildBuy?"build-buy-assessment":websiteScope?"website-scope-planner":assessment?"spreadsheet-assessment":undefined} initialSource={buildBuy||websiteScope||assessment?"":source?.slug||""} initialMarket={websiteScope?(websiteScope.market==="US"?"US":"UK"):source?.market||"UK"} footer={<AgencyFooter/>} initialService={buildBuy||websiteScope?"Web & Development":group?.title ?? ""} initialSubService={buildBuy?"Custom Software Development":websiteScope?websiteService(websiteScope):focus} />;
}
