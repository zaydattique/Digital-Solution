import type { MetadataRoute } from "next";
import { getPublishedProjects, getPublishedArticles } from "@/src/features/content/collections";
import { getPublishedGuides } from "@/src/features/guides/published";
import { absoluteUrl, publishedOrigin } from "@/src/lib/seo";
import { engineeringMenuGroups as serviceMenuGroups, getServiceItemHref } from "@/src/features/services/data/services";

export const dynamic="force-dynamic";
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  if (!publishedOrigin) return [];
  const [guides,projects,articles]=await Promise.all([getPublishedGuides(),getPublishedProjects(),getPublishedArticles()]);
  const paths = [
    "/",
    "/book-a-demo",
    "/tools/spreadsheet-replacement-assessment",
    "/tools/website-development-scope-planner",
    "/tools/build-versus-buy-software-assessment",
    "/about", "/services", "/portfolio", "/process", "/technologies", "/industries", "/insights",
    ...projects.map(project=>`/portfolio/${project.slug}`),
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
