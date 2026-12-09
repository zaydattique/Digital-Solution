import { EditorialPage } from "@/src/components/layout/EditorialPage";
import { pageMetadata } from "@/src/lib/seo";
import { getPublishedProjects } from "@/src/features/content/collections";
import { ProjectGallery } from "@/src/features/projects/ProjectGallery";
export async function generateMetadata(){return pageMetadata("/portfolio","Selected Development Projects","Explore HavocX Agency's selected website and digital development projects.");}
export default async function Portfolio(){const projects=(await getPublishedProjects());return <EditorialPage label="03 / SELECTED WORK" title="Work in practice." intro="Selected digital projects across healthcare, hospitality and local services."><section className="hx-subcontainer hx-editorial-body">{projects.length?<ProjectGallery projects={projects}/>:<p>Discuss your project with our development team.</p>}</section></EditorialPage>;}
