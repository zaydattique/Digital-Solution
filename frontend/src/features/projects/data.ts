export type Project = { id: number; slug: string; name: string; discipline: string; image: string; href: string; summary: string; scope: string; outcome: string };
const slots = [{id:1,slug:"d-square-clinic"},{id:2,slug:"alooverse"},{id:3,slug:"teg-cleaning"}];
export function getProjects(site: Record<string,string>): Project[] {
  return slots.filter(({id})=>site[`project.${id}.approved`]==="true" && site[`project.${id}.title`] && /^https:\/\//.test(site[`project.${id}.href`] || "")).map(({id,slug})=>({id,slug,name:site[`project.${id}.title`],discipline:site[`project.${id}.discipline`]||"Development",image:site[`project.${id}.imageUrl`]||"",href:site[`project.${id}.href`],summary:site[`project.${id}.summary`]||"",scope:site[`project.${id}.scope`]||"",outcome:site[`project.${id}.outcome`]||""}));
}
