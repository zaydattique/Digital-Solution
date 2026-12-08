import type { Metadata } from "next";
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
  const recipient = process.env.FORMSUBMIT_RECIPIENT?.trim() || site["contact.formSubmitRecipient"]?.trim() || "";
  const formSubmitRecipient = /^(?:[a-f0-9]{32}|[^\s@/]+@[^\s@/]+\.[^\s@/]+)$/i.test(recipient) ? recipient : "";
  return <BookDemoPage formSubmitRecipient={formSubmitRecipient} initialService={group?.title ?? ""} initialSubService={focus} />;
}
