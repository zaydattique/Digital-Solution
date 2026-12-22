export type ContentKind="project"|"article"|"industry"|"team"|"testimonial"|"faq";
export type ProjectEntry={kind:"project";slug:string;name:string;discipline:string;image:string;href:string;summary:string;scope:string;outcome:string};
export type ArticleEntry={kind:"article";slug:string;title:string;excerpt:string;sections:readonly {heading:string;body:string}[]};
export type IndustryEntry={kind:"industry";slug:string;title:string;description:string};
export type TeamEntry={kind:"team";slug:string;name:string;role:string;bio:string;image:string};
export type TestimonialEntry={kind:"testimonial";slug:string;name:string;company:string;quote:string;consent:boolean};
export type FaqEntry={kind:"faq";slug:string;question:string;answer:string};
export type ContentEntry=ProjectEntry|ArticleEntry|IndustryEntry|TeamEntry|TestimonialEntry|FaqEntry;
export type ContentRow={kind:ContentKind;slug:string;draft:ContentEntry|null;published:ContentEntry|null;archived:boolean};
export type PublicContentRow=Omit<ContentRow,"draft">&{publishedUpdatedAt?:string};
export function mergeContent<T extends ContentEntry>(kind:T["kind"],defaults:readonly T[],rows:readonly PublicContentRow[]):T[]{const map=new Map(defaults.map(item=>[item.slug,item]));for(const row of rows){if(row.kind!==kind)continue;if(row.archived)map.delete(row.slug);else if(row.published?.kind===kind&&row.published.slug===row.slug)map.set(row.slug,row.published as T);}return [...map.values()];}
