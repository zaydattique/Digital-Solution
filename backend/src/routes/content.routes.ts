import {Router} from "express";
import {eq,or,isNotNull} from "drizzle-orm";
import {z} from "zod";
import {getDatabase} from "../db/client.js";
import {contentEntries,cmsAudit} from "../db/schema.js";
import {verifyAdminKey} from "./site.routes.js";
import {sessionIdentity} from "./admin.routes.js";
import {contentSchema,contentSlug as slug,contentKind as kind} from "../schemas/content.schema.js";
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
