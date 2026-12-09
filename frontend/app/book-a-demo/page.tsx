import {AgencyFooter} from "@/src/components/layout/AgencyFooter";
import type { Metadata } from "next";
import { resolveFormSubmitRecipient } from "@/src/lib/formSubmit";
import { getSiteSettings } from "@/src/lib/site";
import { pageMetadata } from "@/src/lib/seo";
import BookDemoPage from "@/src/features/contact/components/BookDemoPage";
import { serviceMenuGroups } from "@/src/features/services/data/services";

export async function generateMetadata(): Promise<Metadata> { return pageMetadata("/book-a-demo", "Contact HavocX Agency | Discuss a Project", "Discuss a website, mobile app, custom software or systems integration project with HavocX Agency."); }


type ContactRouteProps = {
  searchParams: Promise<{ service?: string; focus?: string }>;
};

export default async function BookADemoRoute({ searchParams }: ContactRouteProps) {
  const params = await searchParams;
  const group = serviceMenuGroups.find((item) => item.id === params.service);
  const focus = group?.services.find((item) => item === params.focus) ?? "";
  const site = await getSiteSettings();
  const formSubmitRecipient = resolveFormSubmitRecipient(site);
  return <BookDemoPage footer={<AgencyFooter/>} formSubmitRecipient={formSubmitRecipient} initialService={group?.title ?? ""} initialSubService={focus} />;
}
