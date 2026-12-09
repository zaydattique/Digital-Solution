export function copy(site:Record<string,string>,group:string,field:string,fallback:string){return site["copy."+group+"."+field]?.trim()||fallback;}
