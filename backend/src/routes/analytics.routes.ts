import {Router} from "express";
import {rateLimit} from "express-rate-limit";
import {sql,gte,desc} from "drizzle-orm";
import {z} from "zod";
import {getDatabase} from "../db/client.js";
import {analyticsDaily,demoRequests} from "../db/schema.js";
import {verifyAdminKey} from "./site.routes.js";
import {sessionIdentity} from "./admin.routes.js";

export const sourceSchema=z.enum(["direct","google","bing","ai","other"]);
const eventSchema=z.object({event:z.literal("page_view"),path:z.string().max(160).regex(/^\/(?:[a-z0-9-]+(?:\/[a-z0-9-]+){0,3})?$/),source:sourceSchema}).strict();
export function createAnalyticsRouter(){
 const router=Router();
 router.use(async(req,res,next)=>{res.set("Cache-Control","private, no-store");if(!verifyAdminKey(req.get("X-Admin-Key"))){res.status(401).json({success:false});return;}next();});
 router.post("/event",rateLimit({windowMs:60000,limit:1200,standardHeaders:"draft-8",legacyHeaders:false}),async(req,res,next)=>{
 const parsed=eventSchema.safeParse(req.body);if(!parsed.success){res.status(400).json({success:false});return;}
 try{const {event,path,source}=parsed.data,day=new Date().toISOString().slice(0,10),bucket=JSON.stringify([day,event,path,source]);
 await getDatabase().insert(analyticsDaily).values({bucket,day,event,path,source,count:1}).onConflictDoUpdate({target:analyticsDaily.bucket,set:{count:sql`${analyticsDaily.count}+1`}});res.status(202).json({success:true});
 }catch(error){next(error);}
 });
 router.get("/report",async(req,res,next)=>{try{
 if((await sessionIdentity(req.get("X-Admin-Session")||""))?.role!=="owner"){res.status(403).json({success:false});return;}
 const since=new Date(Date.now()-29*86400000).toISOString().slice(0,10),db=getDatabase();
 const [events,leads]=await Promise.all([
 db.select({path:analyticsDaily.path,source:analyticsDaily.source,count:sql<number>`sum(${analyticsDaily.count})::int`}).from(analyticsDaily).where(gte(analyticsDaily.day,since)).groupBy(analyticsDaily.path,analyticsDaily.source).orderBy(desc(sql`sum(${analyticsDaily.count})`)).limit(100),
 db.select({source:sql<string>`coalesce(${demoRequests.context}->>'source','unknown')`,count:sql<number>`count(*)::int`}).from(demoRequests).where(gte(demoRequests.createdAt,new Date(since+"T00:00:00Z"))).groupBy(sql`coalesce(${demoRequests.context}->>'source','unknown')`)
 ]);
 res.json({success:true,data:{since,events,leads}});
 }catch(error){next(error);}});
 return router;
}
