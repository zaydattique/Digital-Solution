import {Router} from "express";
import {eq,or,isNotNull} from "drizzle-orm";
import {z} from "zod";
import {getDatabase} from "../db/client.js";
import {contentEntries,cmsAudit} from "../db/schema.js";
import {verifyAdminKey} from "./site.routes.js";
import {sessionIdentity} from "./admin.routes.js";
const slug=z.string().max(100).regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/);
const kind=z.enum(["project","article","industry","team","testimonial","faq"]);
const text=(max:number,min=1)=>z.string().trim().min(min).max(max).refine(s=>!/<\/?[a-z][^>]*>/i.test(s));
const https=z.string().max(1500).refine(s=>{try{const u=new URL(s);return u.protocol==="https:"&&!u.username&&!u.password;}catch{return false;}});
const image=z.string().max(1500).refine(s=>s===""||/^\/assets\/(?:images|brand)\/[a-zA-Z0-9_./-]+$/.test(s)&&!s.includes("..")||https.safeParse(s).success);
export const contentSchema=z.discriminatedUnion("kind",[
z.object({kind:z.literal("project"),slug,name:text(120),discipline:text(120),image,href:https,summary:text(300),scope:text(6000,0),outcome:text(6000,0)}).strict(),
z.object({kind:z.literal("article"),slug,title:text(150),excerpt:text(220,30),sections:z.array(z.object({heading:text(180),body:text(5000,40)}).strict()).min(2).max(8)}).strict(),
z.object({kind:z.literal("industry"),slug,title:text(120),description:text(1200,20)}).strict(),
z.object({kind:z.literal("team"),slug,name:text(100),role:text(100),bio:text(1500),image}).strict(),
z.object({kind:z.literal("testimonial"),slug,name:text(120),company:text(120,0),quote:text(1600,10),consent:z.boolean()}).strict(),
z.object({kind:z.literal("faq"),slug,question:text(200),answer:text(2000,10)}).strict()
]);
const operation=z.discriminatedUnion("intent",[z.object({intent:z.literal("draft"),entry:contentSchema}).strict(),z.object({intent:z.literal("publish")}).strict(),z.object({intent:z.literal("archive")}).strict(),z.object({intent:z.literal("discard")}).strict()]);
export function createContentRouter(){const router=Router();
 router.get("/",async(_req,res,next)=>{try{const rows=await getDatabase().select({kind:contentEntries.kind,slug:contentEntries.slug,published:contentEntries.published,archived:contentEntries.archived}).from(contentEntries).where(or(eq(contentEntries.archived,true),isNotNull(contentEntries.published)));res.set("Cache-Control","no-store").json({success:true,data:rows.map(row=>({...row,published:row.archived?null:row.published}))});}catch(error){next(error);}});
 router.use(async(req,res,next)=>{res.set("Cache-Control","private, no-store");if(!verifyAdminKey(req.get("X-Admin-Key"))){res.status(401).json({success:false});return;}try{if((await sessionIdentity(req.get("X-Admin-Session")||""))?.role!=="owner"){res.status(403).json({success:false});return;}next();}catch(error){next(error);}});
 router.get("/admin",async(_req,res,next)=>{try{res.json({success:true,data:await getDatabase().select().from(contentEntries)});}catch(error){next(error);}});
 router.put("/:kind/:slug",async(req,res,next)=>{const k=kind.safeParse(req.params.kind),s=slug.safeParse(req.params.slug),parsed=operation.safeParse(req.body);if(!k.success||!s.success||!parsed.success){res.status(400).json({success:false});return;}const key=k.data+":"+s.data,input=parsed.data;try{const saved=await getDatabase().transaction(async tx=>{const [prior]=await tx.select().from(contentEntries).where(eq(contentEntries.key,key)).for("update");if(input.intent==="draft"){if(input.entry.kind!==k.data||input.entry.slug!==s.data)return false;await tx.insert(contentEntries).values({key,kind:k.data,slug:s.data,draft:input.entry}).onConflictDoUpdate({target:contentEntries.key,set:{draft:input.entry,updatedAt:new Date()}});}
 else if(input.intent==="publish"){const draft=contentSchema.safeParse(prior?.draft);if(!draft.success||draft.data.kind!==k.data||draft.data.slug!==s.data||(draft.data.kind==="testimonial"&&!draft.data.consent))return false;await tx.update(contentEntries).set({published:draft.data,archived:false,updatedAt:new Date()}).where(eq(contentEntries.key,key));}
 else if(input.intent==="archive"){await tx.insert(contentEntries).values({key,kind:k.data,slug:s.data,archived:true}).onConflictDoUpdate({target:contentEntries.key,set:{archived:true,updatedAt:new Date()}});}
 else {if(!prior)return false;await tx.update(contentEntries).set({draft:prior.published,updatedAt:new Date()}).where(eq(contentEntries.key,key));}
 await tx.insert(cmsAudit).values({action:"content."+input.intent,target:key,previous:prior?JSON.stringify({draft:prior.draft,published:prior.published,archived:prior.archived}):null,next:input.intent==="draft"?JSON.stringify(input.entry):null});return true;});res.status(saved?200:400).json({success:saved});}catch(error){next(error);}});
 return router;
}
