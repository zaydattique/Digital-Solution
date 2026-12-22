"use server";
import { createHash, timingSafeEqual, randomBytes } from "node:crypto";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { revalidatePath, updateTag } from "next/cache";
import {pageCopyDefaults} from "@/src/features/content/page-copy-defaults";
import { SERVICE_ITEM_ROUTES } from "@/src/features/services/data/services";
import { backendAddress } from "@/src/lib/site";

const COOKIE="havocx-admin";
const digest=(value:string)=>createHash("sha256").update(value).digest("hex");
async function sessionRequest(path:string,body:Record<string,string>={}){
 const endpoint=backendAddress("api/v1/admin/"+path),token=process.env.INTERNAL_CMS_TOKEN;
 if(!endpoint||!token||token.length<32)return null;
 try{return await fetch(endpoint,{method:"POST",headers:{"Content-Type":"application/json","X-Admin-Key":token},body:JSON.stringify(body),cache:"no-store",signal:AbortSignal.timeout(5000)});}catch{return null;}
}
export async function getAdminRole(){
 const session=(await cookies()).get(COOKIE)?.value;
 if(!session||!/^[a-f0-9]{64}$/.test(session))return null;
 const response=await sessionRequest("sessions/check",{tokenHash:digest(session)});if(!response?.ok)return null;const result=await response.json() as {data?:{role?:string}};const role=result.data?.role;return role==="owner"||role==="editor"||role==="sales"?role:null;
}
export async function isAdminAuthenticated(){return (await getAdminRole())!==null;}
export async function requireAdminRole(...roles:string[]){const role=await getAdminRole();if(!role)redirect("/admin/login");if(!roles.includes(role))redirect(role==="editor"?"/admin/guides":role==="sales"?"/admin/enquiries":"/admin");return role;}
export async function logIn(form:FormData){
 const gate=await sessionRequest("attempt");
 if(!gate?.ok)redirect("/admin/login?error=unavailable");
 const password=form.get("password"),expected=process.env.ADMIN_PASSWORD,email=String(form.get("email")||"").trim().toLowerCase();
 const token=randomBytes(32).toString("hex");let role="owner";
 if(typeof password!=="string"||password.length>256)redirect("/admin/login?error=invalid");
 if(email){const response=await sessionRequest("accounts/login",{email,password,tokenHash:digest(token)});if(!response?.ok)redirect("/admin/login?error=invalid");role=(await response.json()).data.role;}
 else{if(!expected||expected.length<16||!timingSafeEqual(Buffer.from(digest(password),"hex"),Buffer.from(digest(expected),"hex")))redirect("/admin/login?error=invalid");if(!(await sessionRequest("sessions/create",{tokenHash:digest(token)}))?.ok)redirect("/admin/login?error=unavailable");}
 (await cookies()).set(COOKIE,token,{httpOnly:true,secure:process.env.NODE_ENV==="production",sameSite:"strict",path:"/admin",maxAge:14400});
 redirect(role==="editor"?"/admin/guides":role==="sales"?"/admin/enquiries":"/admin");
}
export async function logOut(){
 const session=(await cookies()).get(COOKIE)?.value;
 if(session&&/^[a-f0-9]{64}$/.test(session)&&!(await sessionRequest("sessions/revoke",{tokenHash:digest(session)}))?.ok)throw new Error("Unable to revoke session. Try again.");
 (await cookies()).set(COOKIE,"",{httpOnly:true,secure:process.env.NODE_ENV==="production",sameSite:"strict",path:"/admin",maxAge:0});
 redirect("/admin/login");
}
async function persistSetting(key: FormDataEntryValue|null, value: FormDataEntryValue|null) {
  await requireAdminRole("owner");
  if (typeof key !== "string" || typeof value !== "string" || value.length > (/^service\.[a-z0-9-]{3,64}\.body$/.test(key) ? 48000 : key==="redirect.rules" ? 10000 : key.startsWith("legal.") && key.endsWith("Body") ? 12000 : 3000)) throw new Error("Invalid setting");
  const endpoint = backendAddress(`api/v1/site/${encodeURIComponent(key)}`);
  const token = process.env.INTERNAL_CMS_TOKEN;
  if (!endpoint || !token) throw new Error("Site content service is not configured");
  const response = await fetch(endpoint, {
    method: "PUT", headers: { "Content-Type": "application/json", "X-Admin-Key": token },
    body: JSON.stringify({ value }), cache: "no-store",
  });
  if (!response.ok) throw new Error("Unable to save content. Please check the field value.");
  updateTag("public-site-settings");
  revalidatePath("/", "layout");
}
export async function saveSetting(form:FormData){await persistSetting(form.get("key"),form.get("value"));redirect("/admin?saved=1");}

export async function uploadMedia(form: FormData) {
  await requireAdminRole("owner");
  const key = form.get("key"), file = form.get("file");
  const allowed = ["brand.logoUrl", "brand.faviconUrl", "brand.ogImageUrl", "home.heroImageUrl", "home.heroVideoUrl"];
  if (typeof key !== "string" || (key !== "library" && !allowed.includes(key) && !/^service[.][a-z0-9-]{3,64}[.]imageUrl$/.test(key)) || !(file instanceof File)) throw new Error("Invalid upload");
  const mime = file.type;
  const image = ["image/jpeg", "image/png", "image/webp"].includes(mime);
  const video = ["video/mp4", "video/webm"].includes(mime);
  if ((!image && !video) || (video && key !== "home.heroVideoUrl" && key !== "library") || (image && key === "home.heroVideoUrl") || file.size > 4 * 1024 * 1024) {
    throw new Error("Unsupported or oversized media");
  }
  const endpoint = backendAddress("api/v1/media");
  const token = process.env.INTERNAL_CMS_TOKEN;
  if (!endpoint || !token) throw new Error("Media API not configured");
  const uploaded = await fetch(endpoint, {
    method: "POST", headers: { "X-Admin-Key": token, "Content-Type": mime },
    body: await file.arrayBuffer(), cache: "no-store", signal: AbortSignal.timeout(95_000),
  });
  if (!uploaded.ok) throw new Error("Media upload or conversion failed");
  const result = await uploaded.json() as { data?: { url?: string } };
  const url = result.data?.url;
  if (!url || !url.startsWith("https://")) throw new Error("Media provider did not return a secure URL");
  if(key==="library")redirect("/admin/media?uploaded=1");
  const saved = await fetch(backendAddress(`api/v1/site/${encodeURIComponent(key)}`)!, {
    method: "PUT", headers: { "X-Admin-Key": token, "Content-Type": "application/json" },
    body: JSON.stringify({ value: url }), cache: "no-store",
  });
  if (!saved.ok) throw new Error("Media converted but publishing URL failed; retry saving the URL manually");
  updateTag("public-site-settings");
  revalidatePath("/", "layout");
  redirect("/admin?uploaded=1");
}

export async function saveEnquiry(form:FormData){await requireAdminRole("owner","sales");const id=Number(form.get("id")),status=form.get("status"),notes=form.get("notes");if(!Number.isSafeInteger(id)||id<1||typeof status!=="string"||typeof notes!=="string"||notes.length>4000)throw new Error("Invalid enquiry");const endpoint=backendAddress("api/v1/enquiries/"+id),token=process.env.INTERNAL_CMS_TOKEN;if(!endpoint||!token)throw new Error("Enquiry service unavailable");const response=await fetch(endpoint,{method:"PUT",headers:{"X-Admin-Key":token,"Content-Type":"application/json"},body:JSON.stringify({status,notes}),cache:"no-store",signal:AbortSignal.timeout(5000)});if(!response.ok)throw new Error("Enquiry could not be updated");revalidatePath("/admin/enquiries");redirect("/admin/enquiries?saved=1");}

export async function saveGuide(form:FormData){await requireAdminRole(...(form.get("intent")==="publish"?["owner"]:["owner","editor"]));const slug=String(form.get("slug")||"");if(!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug)||slug.length>110)throw new Error("Invalid guide slug");const intent=form.get("intent");const endpoint=backendAddress("api/v1/guides/"+slug),token=process.env.INTERNAL_CMS_TOKEN;if(!endpoint||!token)throw new Error("Content service unavailable");const request= intent==="publish"?{intent:"publish"}:{intent:"draft",guide:{slug,title:form.get("title"),description:form.get("description"),market:form.get("market"),area:form.get("area"),industry:form.get("industry"),service:form.get("service"),focus:SERVICE_ITEM_ROUTES[String(form.get("service")||"")]?.split("/").pop()||"",sections:form.getAll("sectionHeading").map((heading,i)=>({heading:String(heading).trim(),body:String(form.getAll("sectionBody")[i]||"").trim()})).filter(section=>section.heading||section.body),sources:form.getAll("sourceLabel").map((label,i)=>({label:String(label).trim(),url:String(form.getAll("sourceUrl")[i]||"").trim()})).filter(source=>source.label||source.url)}};const response=await fetch(endpoint,{method:"PUT",headers:{"X-Admin-Key":token,"Content-Type":"application/json"},body:JSON.stringify(request),cache:"no-store",signal:AbortSignal.timeout(5000)});if(!response.ok)throw new Error("Guide update failed. Check the guide fields and sources.");updateTag("published-guides");revalidatePath("/","layout");redirect("/admin/guides?slug="+encodeURIComponent(slug)+"&saved="+(intent==="publish"?"published":"draft"));}

async function accountRequest(method:string,path:string,body?:object){
 await requireAdminRole("owner");
 const session=(await cookies()).get(COOKIE)?.value,token=process.env.INTERNAL_CMS_TOKEN,url=backendAddress("api/v1/admin/accounts"+path);
 if(!session||!token||!url)throw new Error("Account service unavailable");
 const response=await fetch(url,{method,headers:{"X-Admin-Key":token,"X-Admin-Session":digest(session),"Content-Type":"application/json"},...(body?{body:JSON.stringify(body)}:{}),cache:"no-store",signal:AbortSignal.timeout(10000)});
 if(!response.ok)throw new Error("Account operation failed. Check the supplied details.");
 return response.json();
}
export async function listAdminAccounts(){return (await accountRequest("GET","")).data as {email:string;role:string;disabled:boolean;createdAt:string}[];}
export async function createAdminAccount(form:FormData){await accountRequest("POST","",{email:form.get("email"),password:form.get("password"),role:form.get("role")});redirect("/admin/accounts?saved=1");}
export async function updateAdminAccount(form:FormData){const email=String(form.get("email")||"");const intent=form.get("intent");await accountRequest("PUT","/"+encodeURIComponent(email),intent==="password"?{intent,password:form.get("password")}:{intent:"access",disabled:form.get("disabled")==="true",role:form.get("role")});redirect("/admin/accounts?saved=1");}

async function operationsRequest(path:string,method="GET"){await requireAdminRole("owner");const session=(await cookies()).get(COOKIE)?.value,token=process.env.INTERNAL_CMS_TOKEN,url=backendAddress("api/v1/admin/"+path);if(!session||!token||!url)throw new Error("Operations service unavailable");const response=await fetch(url,{method,headers:{"X-Admin-Key":token,"X-Admin-Session":digest(session)},cache:"no-store",signal:AbortSignal.timeout(5000)});if(!response.ok)throw new Error("Operation failed");return response.json();}
export async function listMediaAssets(){return (await operationsRequest("media")).data as {id:number;url:string;format:string;bytes:number;createdAt:string}[];}
export async function listRevisions(){return (await operationsRequest("revisions")).data as {id:number;action:string;target:string;previous:string;createdAt:string}[];}
export async function restoreGuideRevision(form:FormData){const id=Number(form.get("id"));if(!Number.isSafeInteger(id)||id<1)throw new Error("Invalid revision");await operationsRequest("revisions/"+id+"/restore","POST");redirect("/admin/revisions?restored=1");}
export async function restoreSettingRevision(form:FormData){const id=Number(form.get("id"));const revisions=await listRevisions();const revision=revisions.find(row=>row.id===id&&row.action==="setting.update");if(!revision||["contact.formSubmitRecipient","checkout.whatsappNumber"].includes(revision.target))throw new Error("Revision unavailable");const data=new FormData();data.set("key",revision.target);data.set("value",revision.previous);await saveSetting(data);}

export async function getAdminOverview(){return (await operationsRequest("overview")).data as {enquiries:{status:string;count:number}[];enquirySources:{channel:string;guide:string;tool:string;count:number;qualified:number;won:number}[];guideRecords:number;mediaAssets:number;activeStaff:number};}
export async function fetchAdminExport(kind:string){await requireAdminRole(...(kind==="enquiries"?["owner","sales"]:["owner"]));if(!["enquiries","content"].includes(kind))throw new Error("Unknown export");const session=(await cookies()).get(COOKIE)?.value,token=process.env.INTERNAL_CMS_TOKEN,url=backendAddress("api/v1/admin/export/"+kind);if(!session||!token||!url)throw new Error("Export unavailable");const response=await fetch(url,{headers:{"X-Admin-Key":token,"X-Admin-Session":digest(session)},cache:"no-store",signal:AbortSignal.timeout(15000)});if(!response.ok)throw new Error("Export failed");return await response.text();}

async function contentRequest(path:string,method="GET",body?:object){await requireAdminRole("owner");const session=(await cookies()).get(COOKIE)?.value,token=process.env.INTERNAL_CMS_TOKEN,url=backendAddress("api/v1/content/"+path);if(!session||!token||!url)throw new Error("Content service unavailable");const response=await fetch(url,{method,headers:{"X-Admin-Key":token,"X-Admin-Session":digest(session),"Content-Type":"application/json"},...(body?{body:JSON.stringify(body)}:{}),cache:"no-store",signal:AbortSignal.timeout(8000)});if(!response.ok)throw new Error("Content operation failed. Check the fields and permissions.");return response.json();}
export async function listContentRecords(){return (await contentRequest("admin")).data as import("@/src/features/content/types").ContentRow[];}
export async function saveContentRecord(form:FormData){
 await requireAdminRole("owner");
 const kind=String(form.get("kind")||""),slug=String(form.get("slug")||""),intent=String(form.get("intent")||"");
 if(!["project","article","industry","team","testimonial","faq"].includes(kind)||! /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug)||slug.length>100)throw new Error("Invalid content identifier");
 const read=(key:string)=>String(form.get(key)||"").trim();
 let payload:object={intent};
 if(intent==="draft"){const common={kind,slug};let fields:object;
 switch(kind){case "project":fields={name:read("name"),discipline:read("discipline"),image:read("image"),href:read("href"),summary:read("summary"),scope:read("scope"),outcome:read("outcome")};break;
 case "article":fields={title:read("title"),excerpt:read("excerpt"),sections:form.getAll("heading").map((heading,i)=>({heading:String(heading).trim(),body:String(form.getAll("body")[i]||"").trim()})).filter(section=>section.heading||section.body)};break;
 case "industry":fields={title:read("title"),description:read("description")};break;
 case "team":fields={name:read("name"),role:read("role"),bio:read("bio"),image:read("image")};break;
 case "testimonial":fields={name:read("name"),company:read("company"),quote:read("quote"),consent:form.get("consent")==="on"};break;
 default:fields={question:read("question"),answer:read("answer")};}
 payload={intent,entry:{...common,...fields}};
 }else if(!["publish","archive","discard"].includes(intent))throw new Error("Invalid content action");
 await contentRequest(kind+"/"+slug,"PUT",payload);
 updateTag("published-content");revalidatePath("/","layout");redirect("/admin/content?kind="+kind+"&slug="+slug+"&saved="+intent);
}

export async function saveNavigation(form:FormData){const group=form.get("group");if(group!=="primary"&&group!=="footer")throw new Error("Invalid navigation group");const links=form.getAll("href").map((href,i)=>({href:String(href),label:String(form.getAll("label")[i]||"").trim(),order:Number(form.getAll("order")[i])})).sort((a,b)=>a.order-b.order).map(({href,label})=>({href,label}));await persistSetting("navigation."+group,JSON.stringify(links));redirect("/admin/navigation?saved=1");}
export async function saveSeoRecord(form:FormData){const path=String(form.get("path")||"");if(!/^\/(?:[a-z0-9-]+(?:\/[a-z0-9-]+){0,2})?$/.test(path))throw new Error("Invalid page path");await persistSetting("seo.page:"+path,JSON.stringify({title:String(form.get("title")||"").trim(),description:String(form.get("description")||"").trim()}));redirect("/admin/seo?path="+encodeURIComponent(path)+"&saved=1");}

export async function saveServiceBody(form:FormData){await requireAdminRole("owner");const slug=String(form.get("slug")||"");if(!/^[a-z0-9-]{3,64}$/.test(slug))throw new Error("Invalid service");const pairs=(name:string)=>form.getAll(name+"Title").map((title,i)=>({title:String(title).trim(),desc:String(form.getAll(name+"Body")[i]||"").trim()})).filter(row=>row.title||row.desc);const faq=form.getAll("question").map((q,i)=>({question:String(q).trim(),answer:String(form.getAll("answer")[i]||"").trim()})).filter(row=>row.question||row.answer);await persistSetting("service."+slug+".body",JSON.stringify({deliverables:pairs("deliverable"),workflowSteps:pairs("workflow"),techStack:String(form.get("techStack")||"").split("\n").map(x=>x.trim()).filter(Boolean),faq}));redirect("/admin/services?slug="+encodeURIComponent(slug)+"&saved=1");}
export async function savePageCopy(form:FormData){await requireAdminRole("owner");const group=String(form.get("group")||""),field=String(form.get("field")||"");if(!Object.hasOwn(pageCopyDefaults,group)||!Object.hasOwn(pageCopyDefaults[group],field))throw new Error("Invalid page field");await persistSetting("copy."+group+"."+field,form.get("value"));redirect("/admin/pages?group="+group+"&saved=1");}

export async function saveRedirectRules(form:FormData){await requireAdminRole("owner");const sources=form.getAll("source"),destinations=form.getAll("destination"),statuses=form.getAll("status");const rules=sources.map((source,i)=>({source:String(source).trim(),destination:String(destinations[i]||""),permanent:statuses[i]!=="temporary"})).filter(row=>row.source);await persistSetting("redirect.rules",JSON.stringify(rules));redirect("/admin/redirects?saved=1");}

export async function saveServiceField(form:FormData){await requireAdminRole("owner");const slug=String(form.get("slug")||""),field=String(form.get("field")||"");if(!/^[a-z0-9-]{3,64}$/.test(slug)||!["title","heroSubtitle","shortDescription","imageUrl"].includes(field))throw new Error("Invalid service field");await persistSetting("service."+slug+"."+field,form.get("value"));redirect("/admin/services?slug="+encodeURIComponent(slug)+"&saved=1");}

export async function savePageEditorial(form:FormData){
 await requireAdminRole("owner");
 const read=(key:string)=>String(form.get(key)||"").trim();
 const path=read("path"),intent=read("intent"),version=read("version")||null;
 if(!["draft","publish","reset","discard"].includes(intent)||!path.startsWith("/"))throw new Error("Invalid page operation");
 const pairs=(a:string,b:string,first:string,second:string)=>form.getAll(a).map((v,i)=>({[first]:String(v).trim(),[second]:String(form.getAll(b)[i]||"").trim()})).filter(row=>row[first]||row[second]);
 const page={path,title:read("title"),description:read("description"),h1:read("h1"),intro:read("intro"),
 sections:pairs("heading","body","heading","body"),faq:pairs("question","answer","question","answer"),
 sources:pairs("sourceLabel","sourceUrl","label","url"),links:pairs("linkLabel","linkPath","label","path"),
 author:read("author"),authorBio:read("authorBio"),image:read("image"),alt:read("alt"),caption:read("caption"),rights:read("rights"),noindex:form.get("noindex")==="on"};
 const session=(await cookies()).get(COOKIE)?.value,token=process.env.INTERNAL_CMS_TOKEN,url=backendAddress("api/v1/content/page");
 if(!session||!token||!url)throw new Error("Content service unavailable");
 const response=await fetch(url,{method:"POST",headers:{"X-Admin-Key":token,"X-Admin-Session":digest(session),"Content-Type":"application/json"},body:JSON.stringify(intent==="draft"?{intent,page,version}:{intent,path,version}),cache:"no-store",signal:AbortSignal.timeout(8000)});
 if(response.status===409)throw new Error("This page changed in another session. Reload before saving.");
 if(!response.ok)throw new Error("Page update failed. Check all fields, links and media alt text.");
 if(intent!=="draft"){updateTag("published-content");revalidatePath("/","layout");}
 redirect("/admin/editorial?path="+encodeURIComponent(path)+"&saved="+intent);
}

export async function listPageEditorialRecords(){
 return await contentRequest("admin") as {data:import("@/src/features/content/page-editorial").PageEditorialRow[]};
}

export async function getAnalyticsReport(){
 await requireAdminRole("owner");
 const session=(await cookies()).get(COOKIE)?.value,token=process.env.INTERNAL_CMS_TOKEN,url=backendAddress("api/v1/analytics/report");
 if(!session||!token||!url)throw new Error("Analytics unavailable");
 const res=await fetch(url,{headers:{"X-Admin-Key":token,"X-Admin-Session":digest(session)},cache:"no-store",signal:AbortSignal.timeout(5000)});
 if(!res.ok)throw new Error("Analytics unavailable");
 return (await res.json()).data as {since:string;events:{path:string;source:string;count:number}[];leads:{source:string;count:number}[]};
}
export async function saveSearchReview(form:FormData){
 await requireAdminRole("owner");
 const engine=String(form.get("engine")||""),path=String(form.get("path")||""),result=String(form.get("result")||""),query=String(form.get("query")||"").trim();
 if(!["google","bing","ai"].includes(engine)||!/^\/(?:[a-z0-9-]+(?:\/[a-z0-9-]+){0,3})?$/.test(path)||!["seen","not-seen","inconclusive"].includes(result)||!query||query.length>140||/[<>]/.test(query))throw new Error("Invalid review");
 const {getSiteSettings}=await import("@/src/lib/site");
 let prior:unknown[]=[];try{const parsed=JSON.parse((await getSiteSettings())["search.review"]||"[]");if(Array.isArray(parsed))prior=parsed;}catch{}
 await persistSetting("search.review",JSON.stringify([{engine,path,result,query,checkedAt:new Date().toISOString()},...prior].slice(0,10)));
 redirect("/admin/search-health?saved=1");
}
