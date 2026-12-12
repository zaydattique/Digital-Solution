import {AgencyFooter} from "@/src/components/layout/AgencyFooter";
import type { Metadata } from "next";
import { pageMetadata } from "@/src/lib/seo";
import BookDemoPage from "@/src/features/contact/components/BookDemoPage";
import { getPublishedGuides } from "@/src/features/guides/published";
import { serviceMenuGroups } from "@/src/features/services/data/services";

export async function generateMetadata(): Promise<Metadata> { return pageMetadata("/book-a-demo", "Contact HavocX Agency | Discuss a Project", "Discuss a website, mobile app, custom software or systems integration project with HavocX Agency."); }


type ContactRouteProps = {
  searchParams: Promise<{ service?: string; focus?: string; from?: string }>;
};

export default async function BookADemoRoute({ searchParams }: ContactRouteProps) {
  const params = await searchParams;
  const group = serviceMenuGroups.find((item) => item.id === params.service);
  const focus = group?.services.find((item) => item === params.focus) ?? "";
  const source=typeof params.from==="string"&&/^[a-z0-9-]{1,110}$/.test(params.from)?(await getPublishedGuides()).find(guide=>guide.slug===params.from):undefined;
  return <BookDemoPage initialSource={source?.slug||""} initialMarket={source?.market||"UK"} footer={<AgencyFooter/>} initialService={group?.title ?? ""} initialSubService={focus} />;
}
