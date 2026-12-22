import type {MetadataRoute} from "next";
import {getPublishedProjects,getPublishedArticles,getPublishedIndustries,getPublishedTeam} from "@/src/features/content/collections";
import {getPublishedGuides} from "@/src/features/guides/published";
import {getPublishedContent} from "@/src/features/content/published";
import {pageEditorialFromRows} from "@/src/features/content/page-editorial";
import {basePagePaths,legacySearchPath} from "@/src/features/content/page-registry";
import {industryBriefs} from "@/src/features/content/industry-briefs";
import {absoluteUrl,publishedOrigin} from "@/src/lib/seo";
export const dynamic="force-dynamic";
export default async function sitemap():Promise<MetadataRoute.Sitemap>{
 if(!publishedOrigin)return [];
 const [guides,projects,articles,industries,team,rows]=await Promise.all([getPublishedGuides(),getPublishedProjects(),getPublishedArticles(),getPublishedIndustries(),getPublishedTeam(),getPublishedContent()]);
 const paths=[...basePagePaths,"/editorial-policy","/tools/spreadsheet-replacement-assessment","/tools/website-development-scope-planner",
 ...projects.map(p=>"/portfolio/"+p.slug),...guides.map(g=>"/guides/"+g.slug),...articles.map(a=>"/insights/"+a.slug),
 ...industries.filter(i=>industryBriefs[i.slug]||pageEditorialFromRows(rows,"/industries/"+i.slug)?.sections.length).map(i=>"/industries/"+i.slug),...team.map(t=>"/authors/"+t.slug)];
 return [...new Set(paths)].filter(path=>!legacySearchPath(path)&&!pageEditorialFromRows(rows,path)?.noindex).map(path=>{
 const page=pageEditorialFromRows(rows,path);
 const contentDate=rows.find(row=>row.kind==="article"&&"/insights/"+row.slug===path||row.kind==="project"&&"/portfolio/"+row.slug===path||row.kind==="industry"&&"/industries/"+row.slug===path)?.publishedUpdatedAt;
  const guideDate=guides.find(g=>"/guides/"+g.slug===path)?.updatedAt;
  const dates=[page?.updatedAt,contentDate,guideDate].filter((d):d is string=>Boolean(d)).sort();
  return {url:absoluteUrl(path),...(dates.length?{lastModified:dates[dates.length-1]}:{})};
 });
}
