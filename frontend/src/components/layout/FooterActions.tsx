"use client";
import {useState,type MouseEvent} from "react";
import {Mail} from "lucide-react";
import {claimMailSendPermission} from "@/src/lib/mailRateLimit";
export function FooterEmail({email}:{email:string}){const [message,setMessage]=useState("");function onClick(event:MouseEvent<HTMLAnchorElement>){const permission=claimMailSendPermission();if(!permission.allowed){event.preventDefault();setMessage(permission.message);}}return <><a className="hx-footer-email" href={"mailto:"+email} onClick={onClick}><Mail size={16} aria-hidden="true"/>{email}</a>{message&&<p role="status">{message}</p>}</>;}
export function BackToTop(){return <button type="button" onClick={()=>window.scrollTo({top:0,behavior:window.matchMedia("(prefers-reduced-motion: reduce)").matches?"auto":"smooth"})}>Back to top ↑</button>;}
