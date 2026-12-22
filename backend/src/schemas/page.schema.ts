import {z} from "zod";

const plain=(max:number,min=0)=>z.string().trim().min(min).max(max).refine(s=>!/[<>]/.test(s));
export const publicPagePath=z.string().max(160).refine(path=>
  ["/editorial-policy","/tools/spreadsheet-replacement-assessment","/tools/website-development-scope-planner","/tools/workflow-automation-planner","/resources/workflow-automation-method","/","/about","/services","/portfolio","/process","/technologies","/industries","/insights","/guides","/reviews","/book-a-demo","/privacy-policy","/terms-of-service","/services/marketing-seo/technical-seo"].includes(path) ||
  /^\/(?:services\/(?:development|design)\/[a-z0-9]+(?:-[a-z0-9]+)*|services\/(?:development|design)|(?:guides|insights|industries|portfolio|authors)\/[a-z0-9]+(?:-[a-z0-9]+)*)$/.test(path)
);
const https=z.string().max(1500).refine(s=>{try{const u=new URL(s);return u.protocol==="https:"&&!u.username&&!u.password;}catch{return false;}});
const image=z.string().max(1500).refine(s=>!s||https.safeParse(s).success||/^\/assets\/(?:images|brand)\/[a-zA-Z0-9_./-]+$/.test(s)&&!s.includes(".."));
export const pageContentSchema=z.object({
 path:publicPagePath, title:plain(75),description:plain(180),h1:plain(150,1),intro:plain(1200,1),
 sections:z.array(z.object({heading:plain(180,1),body:plain(7000,1)}).strict()).max(8),
 faq:z.array(z.object({question:plain(200,1),answer:plain(2000,1)}).strict()).max(12),
 sources:z.array(z.object({label:plain(180,1),url:https}).strict()).max(8),
 links:z.array(z.object({label:plain(120,1),path:publicPagePath}).strict()).max(12),
 author:plain(100),authorBio:plain(1500),image,alt:plain(250),caption:plain(500),rights:plain(500),
 noindex:z.boolean()
}).strict().refine(p=>!p.image||Boolean(p.alt),"Image requires alt text");
export const pageOperation=z.discriminatedUnion("intent",[
 z.object({intent:z.literal("draft"),page:pageContentSchema,version:z.string().nullable()}).strict(),
 z.object({intent:z.literal("publish"),path:publicPagePath,version:z.string().nullable()}).strict(),
 z.object({intent:z.literal("reset"),path:publicPagePath,version:z.string().nullable()}).strict(),
 z.object({intent:z.literal("discard"),path:publicPagePath,version:z.string().nullable()}).strict()
]);
