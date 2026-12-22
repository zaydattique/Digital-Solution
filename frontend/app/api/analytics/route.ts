import {backendAddress} from "@/src/lib/site";
export const runtime="nodejs";
export async function POST(request:Request){
 const origin=request.headers.get("origin"),host=request.headers.get("x-forwarded-host")||request.headers.get("host");
 try{if(!origin||!host||new URL(origin).host!==host)return new Response(null,{status:403});}catch{return new Response(null,{status:403});}
 if(!request.headers.get("content-type")?.startsWith("application/json")||Number(request.headers.get("content-length")||0)>1024)return new Response(null,{status:400});
 let body:string;try{body=await request.text();}catch{return new Response(null,{status:400});}
 if(body.length>1024)return new Response(null,{status:413});
 const url=backendAddress("api/v1/analytics/event"),token=process.env.INTERNAL_CMS_TOKEN;
 if(!url||!token)return new Response(null,{status:503});
 try{const res=await fetch(url,{method:"POST",headers:{"X-Admin-Key":token,"Content-Type":"application/json"},body,cache:"no-store",signal:AbortSignal.timeout(3000)});return new Response(null,{status:res.status});}catch{return new Response(null,{status:503});}
}
