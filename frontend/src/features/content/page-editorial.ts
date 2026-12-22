export type PageEditorial={
 path:string;title:string;description:string;h1:string;intro:string;
 sections:{heading:string;body:string}[];faq:{question:string;answer:string}[];
 sources:{label:string;url:string}[];links:{label:string;path:string}[];
 author:string;authorBio:string;image:string;alt:string;caption:string;rights:string;noindex:boolean;
 publishedAt?:string;updatedAt?:string;
};
export type PageEditorialRow={kind:"page";slug:string;draft:PageEditorial|null;published:PageEditorial|null;archived:boolean;updatedAt:string};
export function pageEditorialFromRows(rows:unknown[],path:string):PageEditorial|undefined {
 const row=rows.find((r):r is PageEditorialRow=>typeof r==="object"&&r!==null&&"kind" in r&&r.kind==="page"&&"slug" in r&&r.slug===path);
 return row&&!row.archived&&row.published?.path===path?row.published:undefined;
}
