import { ArrowUpRight } from "lucide-react";
import type { Project } from "./data";
export function ProjectGallery({projects}:{projects:Project[]}) {
  return <div className="hx-projects">{projects.map((project,index)=><a key={project.id} className={index===0?"hx-project hx-project-featured":"hx-project"} href={`/portfolio/${project.slug}`}><div className="hx-project-image">{project.image?<img src={project.image} alt={project.name+" project preview"} loading="lazy" width={900} height={600} decoding="async"/>:<div className="hx-project-wordmark" aria-hidden="true">{project.name}</div>}<span className="hx-project-open"><ArrowUpRight size={24}/></span></div><div className="hx-project-meta"><span>{project.discipline}</span><h3>{project.name}</h3><ArrowUpRight aria-hidden="true" size={22}/></div></a>)}</div>;
}
