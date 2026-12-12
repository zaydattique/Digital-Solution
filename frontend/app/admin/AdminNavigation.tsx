"use client";
import {useState,type ReactNode} from "react";
export function AdminNavigation({children}:{children:ReactNode}){
 const [open,setOpen]=useState(false);
 return <div className="hx-admin-navigation" data-open={open} onKeyDown={event=>{if(event.key==="Escape"){setOpen(false);document.getElementById("admin-nav-toggle")?.focus();}}}>
  <button id="admin-nav-toggle" className="hx-admin-nav-toggle" type="button" aria-expanded={open} aria-controls="admin-navigation" onClick={()=>setOpen(value=>!value)}>Workspace navigation <span aria-hidden="true">{open?"−":"+"}</span></button>
  <nav id="admin-navigation" aria-label="Administration">{children}</nav>
 </div>;
}
