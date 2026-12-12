import { getPublishedGuides } from "@/src/features/guides/published";
import { getPublishedProjects, getPublishedArticles } from "@/src/features/content/collections";
import { engineeringMenuGroups as serviceMenuGroups, getServiceItemHref } from "@/src/features/services/data/services";
import { absoluteUrl, publishedOrigin } from "@/src/lib/seo";
import { getSiteSettings } from "@/src/lib/site";

export async function GET() {
  const [site,guides,projects,articles]=await Promise.all([getSiteSettings(),getPublishedGuides(),getPublishedProjects(),getPublishedArticles()]);
  const brand = site["brand.name"] || "HavocX Agency";
  const lines = [
    `# ${brand}`,
    "",
    "> Independent software development and digital engineering. Websites, applications and custom systems built around your business.",
    "",
    `- [Home](${absoluteUrl("/")})`,
    `- [All services](${absoluteUrl("/services")})`,
    "",
    "## Service categories",
    ...serviceMenuGroups.flatMap((group) => [
      `- [${group.title}](${absoluteUrl(`/services/${group.id}`)}): ${group.description}`,
      ...group.services.map((name) => `  - [${name}](${absoluteUrl(getServiceItemHref(name, group.id))})`),
    ]),
    "",
    "## Project planning tools",
    `- [Spreadsheet replacement assessment](${absoluteUrl("/tools/spreadsheet-replacement-assessment")}): Compare implementation approaches and generate a project requirements brief.`,
    "",
    `- [Website development scope planner](${absoluteUrl("/tools/website-development-scope-planner")}): Prepare a website, booking or e-commerce development brief and launch checks.`,
    "",
    `- [Build vs buy software assessment](${absoluteUrl("/tools/build-versus-buy-software-assessment")}): Compare existing software, configured extensions and bespoke development.`,
    "",
    "## Other public pages",
    `- [Technical SEO](${absoluteUrl("/services/marketing-seo/technical-seo")})`,
    `- [Technologies](${absoluteUrl("/technologies")})`,
    `- [Development guides](${absoluteUrl("/guides")})`,
    `- [About](${absoluteUrl("/about")})`,
    `- [Portfolio](${absoluteUrl("/portfolio")})`,
    `- [Development process](${absoluteUrl("/process")})`,
    `- [Industries](${absoluteUrl("/industries")})`,
    `- [Engineering insights](${absoluteUrl("/insights")})`,
    `- [Contact ${brand}](${absoluteUrl("/book-a-demo")})`,
    `- [Working approach](${absoluteUrl("/reviews")})`,
    `- [Privacy policy](${absoluteUrl("/privacy-policy")})`,
    `- [Terms of service](${absoluteUrl("/terms-of-service")})`,
    "",
    "## Development guides",
    ...guides.map(guide=>`- [${guide.title}](${absoluteUrl("/guides/"+guide.slug)}): ${guide.description}`),
    "## Selected projects",
    ...projects.map(project=>`- [${project.name}](${absoluteUrl("/portfolio/"+project.slug)}): ${project.discipline}`),
    "## Insights",
    ...articles.map(article=>`- [${article.title}](${absoluteUrl("/insights/"+article.slug)}): ${article.excerpt}`),
    `- [OpenAPI descriptor](${absoluteUrl("/api/public/openapi.json")})`,
    `- [Agent discovery catalogue](${absoluteUrl("/.well-known/ard.json")})`,
    `- [Machine-readable capabilities](${absoluteUrl("/api/public/capabilities")})`,
    "",
    "The agency develops software for clients; project scope is agreed individually.",
  ];
  if (!publishedOrigin) {
    return new Response("Public origin not configured.\n", { status: 503, headers: { "Content-Type": "text/plain; charset=utf-8", "Cache-Control": "no-store" } });
  }
  return new Response(lines.join("\n") + "\n", {
    headers: { "Content-Type": "text/plain; charset=utf-8", "Cache-Control": "public, max-age=3600" },
  });
}
