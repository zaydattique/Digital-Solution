import request from "supertest";
import { eq,like } from "drizzle-orm";
import { afterAll, describe, expect, it, vi } from "vitest";
import { createApp } from "../src/app.js";
import { loadEnv } from "../src/config/env.js";
import { closeDatabase, getDatabase } from "../src/db/client.js";
import { demoRequests, siteSettings, adminSessions, enquiryManagement, guideContent, adminAccounts, cmsAudit, contentEntries, adminLoginAttempts } from "../src/db/schema.js";
import { contactRepository } from "../src/repositories/contact.repository.js";
import { DefaultContactService } from "../src/services/contact.service.js";
import { validContactRequest } from "./fixtures.js";

afterAll(async () => {
  if (process.env.RUN_DB_INTEGRATION === "1") await closeDatabase();
});

describe.skipIf(process.env.RUN_DB_INTEGRATION !== "1")("real PostgreSQL contact integration", () => {
  it("inserts a real row, returns a successful response, and tolerates notification failure", async () => {
    const notifications = {
      sendContactNotification: vi.fn(async () => {
        throw new Error("Simulated email provider outage");
      }),
    };
    const contactService = new DefaultContactService(contactRepository, notifications);
    const env = loadEnv();
    const email = `integration-${Date.now()}@example.com`;
    const payload = { ...validContactRequest, email, context:{channel:"quote" as const,guide:"replace-excel-spreadsheets-with-business-software",guideMarket:"UK" as const,country:"GB",currency:"GBP" as const,budget:"1,000–5,000",timeline:"Flexible"} };

    const response = await request(createApp({ env, contactService }))
      .post("/api/v1/contact")
      .set("Origin", "http://localhost:3000")
      .send(payload)
      .expect(201);

    expect(response.body.success).toBe(true);
    expect(notifications.sendContactNotification).toHaveBeenCalledOnce();
    const stored = await getDatabase().select().from(demoRequests).where(eq(demoRequests.email, email));
    expect(stored).toHaveLength(1);
    expect(stored[0].id).toBeGreaterThan(0);
    expect(stored[0].message).toBe(payload.message);
    expect(stored[0].context).toEqual(payload.context);
    await getDatabase().delete(demoRequests).where(eq(demoRequests.email, email));
  });
  it("serves seeded HavocX identity and rejects unauthorized CMS updates", async () => {
    const token = "integration-cms-token-12345678901234567890";
    const old = process.env.INTERNAL_CMS_TOKEN;
    process.env.INTERNAL_CMS_TOKEN = token;
    try {
      const app = createApp({ env: loadEnv(), contactService: {
        submit: vi.fn(async () => { throw new Error("Not used"); }),
      } });
      const initial = await request(app).get("/api/v1/site").expect(200);
      expect(initial.body.data["brand.name"]).toBe("HavocX Agency");
      await request(app).put("/api/v1/site/brand.name").send({ value: "HavocX New" }).expect(401);
      await request(app).put("/api/v1/site/brand.name").set("X-Admin-Key", token).send({ value: "HavocX New" }).expect(200);
      const changed = await request(app).get("/api/v1/site").expect(200);
      expect(changed.body.data["brand.name"]).toBe("HavocX New");
      const stored = await getDatabase().select().from(siteSettings).where(eq(siteSettings.key, "brand.name"));
      expect(stored[0].value).toBe("HavocX New");
      await request(app).put("/api/v1/site/brand.name").set("X-Admin-Key", token).send({ value: "HavocX Agency" }).expect(200);
    } finally {
      if (old === undefined) delete process.env.INTERNAL_CMS_TOKEN;
      else process.env.INTERNAL_CMS_TOKEN = old;
    }
  });

  it("persists valid per-service CMS copy and rejects malformed keys", async () => {
    const token = "integration-cms-token-12345678901234567890";
    const oldToken = process.env.INTERNAL_CMS_TOKEN;
    const key = "service.integration-proof.heroSubtitle";
    process.env.INTERNAL_CMS_TOKEN = token;
    try {
      const app = createApp({ env: loadEnv(), contactService: {
        submit: vi.fn(async () => { throw new Error("Not used"); }),
      } });
      await request(app).put("/api/v1/site/" + key).send({ value: "Blocked" }).expect(401);
      await request(app).put("/api/v1/site/service-invalid-key")
        .set("X-Admin-Key", token).send({ value: "Blocked" }).expect(400);
      await request(app).put("/api/v1/site/" + key)
        .set("X-Admin-Key", token).send({ value: "A CMS integration proof" }).expect(200);
      const response = await request(app).get("/api/v1/site").expect(200);
      expect(response.body.data[key]).toBe("A CMS integration proof");
      const rows = await getDatabase().select().from(siteSettings).where(eq(siteSettings.key, key));
      expect(rows).toHaveLength(1);
      expect(rows[0].value).toBe("A CMS integration proof");
    } finally {
      await getDatabase().delete(siteSettings).where(eq(siteSettings.key, key));
      if (oldToken === undefined) delete process.env.INTERNAL_CMS_TOKEN;
      else process.env.INTERNAL_CMS_TOKEN = oldToken;
    }
  });

  it("creates and revokes admin sessions and saves enquiry management data",async()=>{
    const old=process.env.INTERNAL_CMS_TOKEN,token="integration-cms-token-12345678901234567890";
    process.env.INTERNAL_CMS_TOKEN=token;
    const db=getDatabase(),hash="c".repeat(64);
    const [record]=await db.insert(demoRequests).values(validContactRequest).returning();
    try {
      const app=createApp({env:loadEnv(),contactService:{submit:vi.fn(async()=>{throw new Error("Not used")})}});
      await request(app).post("/api/v1/admin/sessions/create").set("X-Admin-Key",token).send({tokenHash:hash}).expect(201);
      await request(app).post("/api/v1/admin/sessions/check").set("X-Admin-Key",token).send({tokenHash:hash}).expect(200);
      await request(app).post("/api/v1/admin/sessions/revoke").set("X-Admin-Key",token).send({tokenHash:hash}).expect(200);
      await request(app).post("/api/v1/admin/sessions/check").set("X-Admin-Key",token).send({tokenHash:hash}).expect(401);
      await request(app).put("/api/v1/enquiries/"+record.id).set("X-Admin-Key",token).send({status:"qualified",notes:"Integration test"}).expect(200);
      const [saved]=await db.select().from(enquiryManagement).where(eq(enquiryManagement.enquiryId,record.id));
      expect(saved.status).toBe("qualified");
      await request(app).post("/api/v1/admin/sessions/create").set("X-Admin-Key",token).send({tokenHash:hash}).expect(201);
      const overview=await request(app).get("/api/v1/admin/overview").set("X-Admin-Key",token).set("X-Admin-Session",hash).expect(200);
      expect(overview.body.data.enquirySources.some((row:{channel:string;qualified:number})=>row.channel==="unknown"&&row.qualified>=1)).toBe(true);
    }finally{await db.delete(adminSessions).where(eq(adminSessions.tokenHash,hash));await db.delete(demoRequests).where(eq(demoRequests.id,record.id));if(old===undefined)delete process.env.INTERNAL_CMS_TOKEN;else process.env.INTERNAL_CMS_TOKEN=old;}
  });
  it("keeps guide drafts private until explicitly published",async()=>{
    const old=process.env.INTERNAL_CMS_TOKEN,token="integration-cms-token-12345678901234567890";
    process.env.INTERNAL_CMS_TOKEN=token;
    const slug="integration-guide-test";
    const guide={slug,title:"Integration guide for custom business software",description:"A practical development brief for custom business applications.",market:"UK",area:"London",industry:"Business operations",service:"Custom Software Development",focus:"custom-software-development",sections:[1,2,3].map(i=>({heading:"Section "+i,body:"A practical example of a business requirement for a custom development project."})),sources:[{label:"W3C standards",url:"https://www.w3.org/TR/WCAG22/"}]};
    try{const app=createApp({env:loadEnv(),contactService:{submit:vi.fn(async()=>{throw new Error("Not used")})}});
    await request(app).get("/api/v1/guides/admin").expect(401);
    await request(app).put("/api/v1/guides/"+slug).set("X-Admin-Key",token).send({intent:"draft",guide}).expect(200);
    const initial=await request(app).get("/api/v1/guides").expect(200);
    expect(initial.body.data.some((g:{slug:string})=>g.slug===slug)).toBe(false);
    await request(app).put("/api/v1/guides/"+slug).set("X-Admin-Key",token).send({intent:"publish"}).expect(200);
    const published=await request(app).get("/api/v1/guides").expect(200);
    expect(published.body.data.some((g:{slug:string})=>g.slug===slug)).toBe(true);
    await request(app).put("/api/v1/guides/"+slug).set("X-Admin-Key",token).send({intent:"draft",guide:{...guide,title:"Updated draft title for this guide"}}).expect(200);
    const unchanged=await request(app).get("/api/v1/guides").expect(200);
    expect(unchanged.body.data.find((g:{slug:string})=>g.slug===slug).title).toBe(guide.title);
    }finally{await getDatabase().delete(guideContent).where(eq(guideContent.slug,slug));if(old===undefined)delete process.env.INTERNAL_CMS_TOKEN;else process.env.INTERNAL_CMS_TOKEN=old;}
  });
 it("limits staff access and revokes sessions on account disable",async()=>{
 const old=process.env.INTERNAL_CMS_TOKEN,token="integration-cms-token-12345678901234567890";process.env.INTERNAL_CMS_TOKEN=token;
 const db=getDatabase(),email="cms-editor-test@example.com",ownerHash="d".repeat(64),editorHash="e".repeat(64),password="integration-password-only-2026";
 try{const app=createApp({env:loadEnv(),contactService:{submit:vi.fn(async()=>{throw new Error("Not used")})}});
 await request(app).post("/api/v1/admin/sessions/create").set("X-Admin-Key",token).send({tokenHash:ownerHash}).expect(201);
 await request(app).post("/api/v1/admin/accounts").set("X-Admin-Key",token).set("X-Admin-Session",ownerHash).send({email,password,role:"editor"}).expect(201);
 const [stored]=await db.select().from(adminAccounts).where(eq(adminAccounts.email,email));expect(stored.passwordHash).not.toBe(password);
 await request(app).post("/api/v1/admin/accounts/login").set("X-Admin-Key",token).send({email,password,tokenHash:editorHash}).expect(201);
 const identity=await request(app).post("/api/v1/admin/sessions/check").set("X-Admin-Key",token).send({tokenHash:editorHash}).expect(200);expect(identity.body.data.role).toBe("editor");
 for(const path of ["accounts","media","revisions","overview","export/content","export/enquiries"])await request(app).get("/api/v1/admin/"+path).set("X-Admin-Key",token).set("X-Admin-Session",editorHash).expect(403);
 const list=await request(app).get("/api/v1/admin/accounts").set("X-Admin-Key",token).set("X-Admin-Session",ownerHash).expect(200);expect(list.body.data[0]).not.toHaveProperty("passwordHash");
 const backup=await request(app).get("/api/v1/admin/export/content").set("X-Admin-Key",token).set("X-Admin-Session",ownerHash).expect(200);expect(backup.body).not.toHaveProperty("accounts");expect(backup.body.settings.some((s:{key:string})=>s.key==="contact.formSubmitRecipient")).toBe(false);
 await request(app).put("/api/v1/admin/accounts/"+encodeURIComponent(email)).set("X-Admin-Key",token).set("X-Admin-Session",ownerHash).send({intent:"access",disabled:true,role:"editor"}).expect(200);
 await request(app).post("/api/v1/admin/sessions/check").set("X-Admin-Key",token).send({tokenHash:editorHash}).expect(401);
 }finally{await db.delete(adminAccounts).where(eq(adminAccounts.email,email));await db.delete(adminSessions).where(eq(adminSessions.tokenHash,ownerHash));await db.delete(cmsAudit).where(eq(cmsAudit.target,email));if(old===undefined)delete process.env.INTERNAL_CMS_TOKEN;else process.env.INTERNAL_CMS_TOKEN=old;}
 });
 it("enforces owner content access and keeps drafts private through publish and archive",async()=>{
 const old=process.env.INTERNAL_CMS_TOKEN,token="integration-cms-token-12345678901234567890";process.env.INTERNAL_CMS_TOKEN=token;
 const db=getDatabase(),hash="f".repeat(64),slug="integration-project-test",key="project:"+slug;
 const entry={kind:"project",slug,name:"Example project for isolated integration test",discipline:"Web development",image:"",href:"https://example.com/",summary:"A project used to test the CMS publishing lifecycle.",scope:"",outcome:""};
 const path="/api/v1/content/project/"+slug;
 try{
 const app=createApp({env:loadEnv(),contactService:{submit:vi.fn(async()=>{throw new Error("Not used")})}});
 await request(app).get("/api/v1/content/admin").expect(401);
 await request(app).get("/api/v1/content/admin").set("X-Admin-Key",token).expect(403);
 await request(app).put(path).set("X-Admin-Key",token).send({intent:"archive"}).expect(403);
 await request(app).post("/api/v1/admin/sessions/create").set("X-Admin-Key",token).send({tokenHash:hash}).expect(201);
 const authorized=(url:string)=>request(app).put(url).set("X-Admin-Key",token).set("X-Admin-Session",hash);
 await authorized(path).send({intent:"draft",entry:{...entry,href:"javascript:alert(1)"}}).expect(400);
 await authorized(path).send({intent:"draft",entry}).expect(200);
 const draft=await request(app).get("/api/v1/content").expect(200);
 expect(draft.body.data.some((row:{slug:string})=>row.slug===slug)).toBe(false);
 await authorized(path).send({intent:"publish"}).expect(200);
 const published=await request(app).get("/api/v1/content").expect(200);
 const visible=published.body.data.find((row:{slug:string})=>row.slug===slug);
 expect(visible.published.name).toBe(entry.name);expect(visible).not.toHaveProperty("draft");
 await authorized(path).send({intent:"draft",entry:{...entry,name:"Private revision"}}).expect(200);
 const unchanged=await request(app).get("/api/v1/content").expect(200);
 expect(unchanged.body.data.find((row:{slug:string})=>row.slug===slug).published.name).toBe(entry.name);
 await authorized(path).send({intent:"archive"}).expect(200);
 const archived=await request(app).get("/api/v1/content").expect(200);
 const hidden=archived.body.data.find((row:{slug:string})=>row.slug===slug);
 expect(hidden.archived).toBe(true);expect(hidden.published).toBeNull();expect(hidden).not.toHaveProperty("draft");
 await authorized(path).send({intent:"publish"}).expect(200);
 const restored=await request(app).get("/api/v1/content").expect(200);
 expect(restored.body.data.find((row:{slug:string})=>row.slug===slug).published.name).toBe("Private revision");
 const quote={kind:"testimonial",slug:"integration-consent-test",name:"Integration test record",company:"",quote:"An isolated test quotation, never published without consent.",consent:false};
 await authorized("/api/v1/content/testimonial/"+quote.slug).send({intent:"draft",entry:quote}).expect(200);
 await authorized("/api/v1/content/testimonial/"+quote.slug).send({intent:"publish"}).expect(400);
 await request(app).put("/api/v1/site/navigation.primary").set("X-Admin-Key",token).send({value:JSON.stringify([{href:"javascript:alert(1)",label:"Invalid"}])}).expect(400);
 await request(app).put("/api/v1/site/"+encodeURIComponent("seo.page:/about")).set("X-Admin-Key",token).send({value:JSON.stringify({title:"<script>Invalid</script>",description:""})}).expect(400);
 }finally{await db.delete(contentEntries).where(eq(contentEntries.key,key));await db.delete(contentEntries).where(eq(contentEntries.key,"testimonial:integration-consent-test"));await db.delete(cmsAudit).where(eq(cmsAudit.target,key));await db.delete(cmsAudit).where(eq(cmsAudit.target,"testimonial:integration-consent-test"));await db.delete(adminSessions).where(eq(adminSessions.tokenHash,hash));if(old===undefined)delete process.env.INTERNAL_CMS_TOKEN;else process.env.INTERNAL_CMS_TOKEN=old;}
 });
 it("validates service body, page copy, and retired URL rules; hides private settings from public reads",async()=>{
 const old=process.env.INTERNAL_CMS_TOKEN,token="integration-cms-token-12345678901234567890";process.env.INTERNAL_CMS_TOKEN=token;
 const db=getDatabase(),keys=["service.custom-website-development.body","copy.home.studioTitle","redirect.rules","contact.formSubmitRecipient"];
 const app=createApp({env:loadEnv(),contactService:{submit:vi.fn(async()=>{throw new Error("Not used")})}});
 const set=(key:string,value:string)=>request(app).put("/api/v1/site/"+encodeURIComponent(key)).set("X-Admin-Key",token).send({value});
 try{
 const body={deliverables:[{title:"Integration test deliverable",desc:"A valid content record."}],workflowSteps:[{title:"Test",desc:"Test the workflow."}],techStack:["Next.js"],faq:[]};
 await set(keys[0],JSON.stringify({...body,deliverables:[]})).expect(400);
 await set(keys[0],JSON.stringify(body)).expect(200);
 await set(keys[1],"<script>invalid</script>").expect(400);
 await set(keys[1],"Integration test homepage text").expect(200);
 await set(keys[2],JSON.stringify([{source:"/admin/login",destination:"/services",permanent:true}])).expect(400);
 await set(keys[2],JSON.stringify([{source:"/retired-test",destination:"https://example.com",permanent:true}])).expect(400);
 await set(keys[2],JSON.stringify([{source:"/retired-test",destination:"/services",permanent:true}])).expect(200);
 await set(keys[3],"integration-private@example.com").expect(200);
 const visible=await request(app).get("/api/v1/site").expect(200);expect(visible.body.data).not.toHaveProperty(keys[3]);expect(JSON.parse(visible.body.data[keys[0]])).toEqual(body);
 const privateView=await request(app).get("/api/v1/site").set("X-Admin-Key",token).expect(200);expect(privateView.body.data[keys[3]]).toBe("integration-private@example.com");
 }finally{for(const key of keys){await db.delete(siteSettings).where(eq(siteSettings.key,key));await db.delete(cmsAudit).where(eq(cmsAudit.target,key));}if(old===undefined)delete process.env.INTERNAL_CMS_TOKEN;else process.env.INTERNAL_CMS_TOKEN=old;}
 });
  it("uses a database-backed production VPS quota across application instances",async()=>{
    const env={...loadEnv(),NODE_ENV:"production" as const,DEPLOYMENT_MODE:"vps" as const,INTERNAL_CMS_TOKEN:"integration-contact-token-12345678901234567890",CONTACT_RATE_LIMIT_MAX:2,CONTACT_RATE_LIMIT_WINDOW_MS:600000};
    const notifications={sendContactNotification:vi.fn(async()=>{}),sendAcknowledgement:vi.fn(async()=>{})};
    const service=new DefaultContactService(contactRepository,notifications),email="vps-rate-integration@example.com",payload={...validContactRequest,email};
    try{await request(createApp({env,contactService:service})).post("/api/v1/contact").send(payload).expect(201);await request(createApp({env,contactService:service})).post("/api/v1/contact").send(payload).expect(201);await request(createApp({env,contactService:service})).post("/api/v1/contact").send(payload).expect(429);expect(notifications.sendContactNotification).toHaveBeenCalledTimes(2);expect(notifications.sendAcknowledgement).toHaveBeenCalledTimes(2);expect(await getDatabase().select().from(demoRequests).where(eq(demoRequests.email,email))).toHaveLength(2);}
    finally{await getDatabase().delete(demoRequests).where(eq(demoRequests.email,email));await getDatabase().delete(adminLoginAttempts).where(like(adminLoginAttempts.bucket,"contact:%"));}
  });
});
