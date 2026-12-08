import type { MetadataRoute } from "next";
import { getSiteSettings } from "@/src/lib/site";
import { getProjects } from "@/src/features/projects/data";
import { getPublishedGuides } from "@/src/features/guides/published";
import { articles } from "@/src/features/insights/data";
import { absoluteUrl, publishedOrigin } from "@/src/lib/seo";
import { engineeringMenuGroups as serviceMenuGroups, getServiceItemHref } from "@/src/features/services/data/services";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  if (!publishedOrigin) return [];
  const guides=await getPublishedGuides();
  const paths = [
    "/",
    "/book-a-demo",
    "/about", "/services", "/portfolio", "/process", "/technologies", "/industries", "/insights",
    ...getProjects(await getSiteSettings()).map(project=>`/portfolio/${project.slug}`),
    "/guides", ...guides.map(guide=>`/guides/${guide.slug}`),
    ...articles.map(article=>`/insights/${article.slug}`),
    "/reviews",
    "/services/marketing-seo/technical-seo",
    "/privacy-policy",
    "/terms-of-service",
    ...serviceMenuGroups.flatMap((group) => [
      `/services/${group.id}`,
      ...group.services.map((service) => getServiceItemHref(service, group.id)),
    ]),
  ];
  return [...new Set(paths)].map((path) => ({
    url: absoluteUrl(path),
    changeFrequency: path === "/" ? "weekly" : "monthly",
    priority: path === "/" ? 1 : path === "/book-a-demo" ? 0.7 : 0.6,
  }));
}
