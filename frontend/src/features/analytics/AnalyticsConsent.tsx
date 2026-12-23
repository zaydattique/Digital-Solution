"use client";
import {useEffect,useRef,useState} from "react";
import {usePathname} from "next/navigation";
import {analyticsAllowed,initialiseSource,publicAnalyticsPath,setAnalyticsChoice} from "./attribution";

type AnalyticsWindow=Window&{dataLayer?:unknown[];gtag?:(...args:unknown[])=>void};
export function AnalyticsConsent({measurementId}:{measurementId:string}){
 const path=usePathname(),last=useRef(""),[open,setOpen]=useState(false),[allowed,setAllowed]=useState(false);
 useEffect(()=>{
  const sync=()=>{let chosen=false;try{chosen=Boolean(localStorage.getItem("havocx-analytics-consent"));}catch{}setAllowed(analyticsAllowed());setOpen(!chosen);};
  const settings=()=>setOpen(true);
  sync();window.addEventListener("havocx-consent",sync);window.addEventListener("havocx-privacy-settings",settings);window.addEventListener("storage",sync);
  return()=>{window.removeEventListener("havocx-consent",sync);window.removeEventListener("havocx-privacy-settings",settings);window.removeEventListener("storage",sync);};
 },[]);
 useEffect(()=>{
  if(!allowed){last.current="";if(measurementId)(window as unknown as Record<string,unknown>)["ga-disable-"+measurementId]=true;return;}
  if(!publicAnalyticsPath(path)){if(measurementId)(window as unknown as Record<string,unknown>)["ga-disable-"+measurementId]=true;return;}
  const source=initialiseSource();
  if(measurementId&&/^G-[A-Z0-9]{4,20}$/.test(measurementId)){
   const w=window as AnalyticsWindow;(window as unknown as Record<string,unknown>)["ga-disable-"+measurementId]=false;
   if(!w.gtag){w.dataLayer=w.dataLayer||[];w.gtag=(...args:unknown[])=>{w.dataLayer!.push(args);};w.gtag("js",new Date());w.gtag("config",measurementId,{send_page_view:false,allow_google_signals:false,allow_ad_personalization_signals:false,page_location:location.origin+path,page_referrer:""});
    const script=document.createElement("script");script.async=true;script.src="https://www.googletagmanager.com/gtag/js?id="+encodeURIComponent(measurementId);document.head.appendChild(script);
   }
  }
  if(last.current===path)return;last.current=path;
  void fetch("/api/analytics",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({event:"page_view",path,source}),keepalive:true}).catch(()=>{});
  (window as AnalyticsWindow).gtag?.("event","page_view",{page_location:location.origin+path,page_referrer:"",page_title:document.title});
 },[path,allowed,measurementId]);
 if(!open||path.startsWith("/admin")||path.startsWith("/checkout"))return null;
 const choose=(yes:boolean)=>{setAnalyticsChoice(yes);setAllowed(yes);setOpen(false);};
 return <aside className="hx-analytics-consent" aria-label="Analytics preferences"><p>Optional analytics helps us understand which pages lead to enquiries. Google Analytics is used only when configured and accepted. <a href="/privacy-policy">Privacy policy</a></p><div><button type="button" onClick={()=>choose(false)}>Decline</button><button type="button" onClick={()=>choose(true)}>Accept analytics</button></div></aside>;
}
export function AnalyticsSettingsButton(){return <button className="hx-privacy-button" type="button" onClick={()=>window.dispatchEvent(new Event("havocx-privacy-settings"))}>Analytics preferences</button>;}
