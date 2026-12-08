import {NextResponse} from "next/server";
import {publishedOrigin,absoluteUrl} from "@/src/lib/seo";
export function GET(){
 if(!publishedOrigin)return NextResponse.json({error:"Public origin not configured"},{status:503,headers:{"Cache-Control":"no-store"}});
 return NextResponse.json({specVersion:"0.9",host:{displayName:"HavocX Agency",documentationUrl:absoluteUrl("/services"),logoUrl:absoluteUrl("/assets/brand/logo/HavocX_Monogram_Square.png")},entries:[{identifier:"urn:air:"+new URL(publishedOrigin).hostname+":development-catalogue:openapi",displayName:"HavocX development service catalogue",type:"application/vnd.oai.openapi+json",url:absoluteUrl("/api/public/openapi.json")}]},{headers:{"Content-Type":"application/ai-catalog+json","Cache-Control":"public, max-age=300","X-Robots-Tag":"noindex"}});
}
