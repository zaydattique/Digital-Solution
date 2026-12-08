"use client";
import {useState} from "react";
import {usePathname} from "next/navigation";
import dynamic from "next/dynamic";
import {Hand} from "lucide-react";
import {brandAssets} from "@/src/components/brand/assets";
const Assistant=dynamic(()=>import("./EnquiryAssistant").then(module=>module.EnquiryAssistant),{ssr:false,loading:()=> <aside className="hx-assistant" aria-live="polite"><span className="hx-assistant-launch">Opening project enquiry…</span></aside>});
export function DeferredEnquiryAssistant({recipient}:{recipient:string}){
 const path=usePathname();const [started,setStarted]=useState(false);
 if(path.startsWith("/admin")||path.startsWith("/checkout")||path.startsWith("/book-a-demo")||path.startsWith("/services/software-tools"))return null;
 if(started)return <Assistant recipient={recipient} initialOpen/>;
 return <aside className="hx-assistant" aria-label="Project enquiry assistant"><button className="hx-assistant-launch" aria-label="Let’s talk" aria-expanded={false} type="button" onClick={()=>setStarted(true)}><img src={brandAssets.appleTouchIcon} alt="" width={32} height={32}/><Hand className="hx-assistant-wave" size={18} aria-hidden="true"/>Let&apos;s talk</button></aside>;
}
