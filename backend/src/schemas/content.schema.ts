import {z} from "zod";
export const contentSlug=z.string().max(100).regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/);
export const contentKind=z.enum(["project","article","industry","team","testimonial","faq"]);
const text=(max:number,min=1)=>z.string().trim().min(min).max(max).refine(s=>!/<\/?[a-z][^>]*>/i.test(s));
const https=z.string().max(1500).refine(s=>{try{const u=new URL(s);return u.protocol==="https:"&&!u.username&&!u.password;}catch{return false;}});
const image=z.string().max(1500).refine(s=>s===""||/^\/assets\/(?:images|brand)\/[a-zA-Z0-9_./-]+$/.test(s)&&!s.includes("..")||https.safeParse(s).success);
export const contentSchema=z.discriminatedUnion("kind",[
z.object({kind:z.literal("project"),slug:contentSlug,name:text(120),discipline:text(120),image,href:https,summary:text(300),scope:text(6000,0),outcome:text(6000,0)}).strict(),
z.object({kind:z.literal("article"),slug:contentSlug,title:text(150),excerpt:text(220,30),sections:z.array(z.object({heading:text(180),body:text(5000,40)}).strict()).min(2).max(8)}).strict(),
z.object({kind:z.literal("industry"),slug:contentSlug,title:text(120),description:text(1200,20)}).strict(),
z.object({kind:z.literal("team"),slug:contentSlug,name:text(100),role:text(100),bio:text(1500),image}).strict(),
z.object({kind:z.literal("testimonial"),slug:contentSlug,name:text(120),company:text(120,0),quote:text(1600,10),consent:z.boolean()}).strict(),
z.object({kind:z.literal("faq"),slug:contentSlug,question:text(200),answer:text(2000,10)}).strict()
]);
