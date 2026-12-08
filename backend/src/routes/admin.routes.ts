import { Router } from "express";
import { and, eq, gt, lte, sql, desc } from "drizzle-orm";
import { z } from "zod";
import { getDatabase } from "../db/client.js";
import { adminSessions, adminLoginAttempts, cmsAudit } from "../db/schema.js";
import { verifyAdminKey } from "./site.routes.js";
const sessionSchema=z.object({tokenHash:z.string().regex(/^[a-f0-9]{64}$/)}).strict();
export function createAdminRouter(){
 const router=Router();
 router.use((req,res,next)=>{res.set("Cache-Control","private, no-store");if(!verifyAdminKey(req.get("X-Admin-Key"))){res.status(401).json({success:false,error:{code:"UNAUTHORIZED",message:"Not authorized"}});return;}next();});
 // Global, atomic, database-backed limit prevents distributed guessing. No raw IP or password stored.
 router.post("/attempt",async(_req,res,next)=>{try{
 const db=getDatabase(),now=new Date(),expires=new Date(now.getTime()+60_000);
 const [row]=await db.insert(adminLoginAttempts).values({bucket:"admin",count:1,expiresAt:expires}).onConflictDoUpdate({target:adminLoginAttempts.bucket,set:{count:sql`case when ${adminLoginAttempts.expiresAt} <= now() then 1 else ${adminLoginAttempts.count}+1 end`,expiresAt:sql`case when ${adminLoginAttempts.expiresAt} <= now() then now() + interval '1 minute' else ${adminLoginAttempts.expiresAt} end`}}).returning();
 if(!row||row.count>10){res.set("Retry-After","60").status(429).json({success:false});return;}res.json({success:true});
 }catch(error){next(error);}});
 router.post("/sessions/create",async(req,res,next)=>{const parsed=sessionSchema.safeParse(req.body);if(!parsed.success){res.status(400).json({success:false});return;}try{const db=getDatabase();await db.transaction(async tx=>{await tx.delete(adminSessions).where(lte(adminSessions.expiresAt,new Date()));await tx.insert(adminSessions).values({tokenHash:parsed.data.tokenHash,expiresAt:new Date(Date.now()+4*60*60*1000)});await tx.insert(cmsAudit).values({action:"session.create",target:"administrator"});});res.status(201).json({success:true});}catch(error){next(error);}});
 router.post("/sessions/check",async(req,res,next)=>{const parsed=sessionSchema.safeParse(req.body);if(!parsed.success){res.status(400).json({success:false});return;}try{const [row]=await getDatabase().select({tokenHash:adminSessions.tokenHash}).from(adminSessions).where(and(eq(adminSessions.tokenHash,parsed.data.tokenHash),gt(adminSessions.expiresAt,new Date()))).limit(1);res.status(row?200:401).json({success:!!row});}catch(error){next(error);}});
 router.post("/sessions/revoke",async(req,res,next)=>{const parsed=sessionSchema.safeParse(req.body);if(!parsed.success){res.status(400).json({success:false});return;}try{await getDatabase().transaction(async tx=>{await tx.delete(adminSessions).where(eq(adminSessions.tokenHash,parsed.data.tokenHash));await tx.insert(cmsAudit).values({action:"session.revoke",target:"administrator"});});res.json({success:true});}catch(error){next(error);}});
 router.get("/audit",async(_req,res,next)=>{try{const rows=await getDatabase().select({id:cmsAudit.id,action:cmsAudit.action,target:cmsAudit.target,createdAt:cmsAudit.createdAt}).from(cmsAudit).orderBy(desc(cmsAudit.id)).limit(100);res.json({success:true,data:rows});}catch(error){next(error);}});
 return router;
}
