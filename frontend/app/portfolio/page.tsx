import {copy} from "@/src/features/content/page-copy";
import {getSiteSettings} from "@/src/lib/site";
import { EditorialPage } from "@/src/components/layout/EditorialPage";
import { pageMetadata } from "@/src/lib/seo";
import { getPublishedProjects } from "@/src/features/content/collections";
import { ProjectGallery } from "@/src/features/projects/ProjectGallery";
export async function generateMetadata(){return pageMetadata("/portfolio","Selected Development Projects","Explore HavocX Agency's selected website and digital development projects.");}
export default async function Portfolio(){const site=await getSiteSettings();const c=(key:string,fallback:string)=>copy(site,"portfolio",key,fallback);const projects=(await getPublishedProjects());return <EditorialPage path="/portfolio" label="03 / SELECTED WORK" title={c("title","Work in practice.")} intro={c("intro","Selected digital projects across healthcare, hospitality and local services.")}><section className="hx-subcontainer hx-editorial-body"><h2 className="hx-visually-hidden">Selected projects</h2>{projects.length?<ProjectGallery projects={projects}/>:<p>Discuss your project with our development team.</p>}</section></EditorialPage>;}
