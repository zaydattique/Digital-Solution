import {NextResponse} from "next/server";
import {absoluteUrl,publishedOrigin} from "@/src/lib/seo";
import {engineeringMenuGroups,getServiceItemHref} from "@/src/features/services/data/services";
import { getPublishedGuides } from "@/src/features/guides/published";
export async function GET(){
 if(!publishedOrigin)return NextResponse.json({error:"Public origin not configured"},{status:503,headers:{"Cache-Control":"no-store","X-Robots-Tag":"noindex"}});
 const guides=await getPublishedGuides();
 return NextResponse.json({name:"HavocX Agency",description:"Independent software development and digital engineering",website:publishedOrigin,services:engineeringMenuGroups.flatMap(group=>group.services.map(name=>({name,category:group.title,url:absoluteUrl(getServiceItemHref(name,group.id))}))),guides:guides.map(({slug,title,description,market,area,service,focus})=>({title,description,market,area,service,serviceUrl:absoluteUrl(getServiceItemHref(service,engineeringMenuGroups.find(group=>group.services.includes(service))?.id||"development")),focus,url:absoluteUrl("/guides/"+slug)})),contact:{url:absoluteUrl("/book-a-demo"),method:"human-confirmed project enquiry",requiredFields:["name","email","company","service","project requirements"],optionalFields:["phone","budget","timeline"]}},{headers:{"Cache-Control":"public, max-age=300, stale-while-revalidate=3600","X-Robots-Tag":"noindex"}});
}
