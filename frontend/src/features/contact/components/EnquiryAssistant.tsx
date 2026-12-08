"use client";
import { usePathname } from "next/navigation";
import { useRef, useState, type FormEvent } from "react";
import { Hand, X } from "lucide-react";
import { brandAssets } from "@/src/components/brand/assets";
import { engineeringMenuGroups } from "@/src/features/services/data/services";
import { submitContactRequest, ApiClientError } from "@/src/lib/api/contact";
import { CountryPhone, formatPhone } from "./CountryPhone";
const options=engineeringMenuGroups.flatMap(group=>group.services.map(service=>({service,group:group.title})));
export function EnquiryAssistant({recipient,initialOpen=false}:{recipient:string;initialOpen?:boolean}){
 const path=usePathname();const [open,setOpen]=useState(initialOpen),[step,setStep]=useState(0),[service,setService]=useState(""),[custom,setCustom]=useState(""),[message,setMessage]=useState(""),[budget,setBudget]=useState(""),[timeline,setTimeline]=useState(""),[name,setName]=useState(""),[email,setEmail]=useState(""),[company,setCompany]=useState(""),[phone,setPhone]=useState(""),[country,setCountry]=useState("GB"),[busy,setBusy]=useState(false),[error,setError]=useState(""),[done,setDone]=useState(false);const launcher=useRef<HTMLButtonElement>(null);
 if(path.startsWith("/admin")||path.startsWith("/checkout")||path.startsWith("/book-a-demo")||path.startsWith("/services/software-tools"))return null;
 function close(){setOpen(false);launcher.current?.focus()}
 async function next(event:FormEvent<HTMLFormElement>){
 event.preventDefault();setError("");
 if(step===0){if(!service||service==="Other"&&!custom.trim()){setError("Choose a service first.");return;}setStep(1);return;}
 if(step===1){if(!message.trim()){setError("Please describe your project.");return;}setStep(2);return;}
 if(busy)return;
 if(!/^[\p{L}\p{M} .'-]+$/u.test(name.trim())||!/^\S+@\S+\.\S+$/.test(email.trim())||!company.trim()||(phone&&!/^\d{7,14}$/.test(phone))){setError("Please check your contact details.");return;}
 setBusy(true);try{const picked=options.find(item=>item.service===service);await submitContactRequest({name:name.trim(),email:email.trim(),company:company.trim(),phone:formatPhone(country,phone),service:picked?.group||"Something else",subService:picked?.service||custom.trim(),message:[message.trim(),"Estimated budget: "+(budget||"Not specified"),"Preferred timeline: "+(timeline||"Not specified"),"Source: website enquiry assistant"].join("\n\n")},recipient);setDone(true);}catch(e){setError(e instanceof ApiClientError?e.message:"Unable to send the request. Please try again.");}finally{setBusy(false);}
 }
 return <aside className="hx-assistant" aria-label="Project enquiry assistant" onKeyDown={e=>{if(e.key==="Escape"&&open){e.stopPropagation();close()}}}>
 {open&&<section className="hx-assistant-panel" id="hx-enquiry-assistant" aria-label="Project enquiry"><header className="hx-assistant-head"><div><strong>Let&apos;s discuss your project</strong><small>Guided enquiry · HavocX Agency</small></div><button type="button" aria-label="Close enquiry assistant" onClick={close}><X size={20}/></button></header><div className="hx-assistant-body">
 {done?<><p role="status">Your request has been received. Our team will review your project details.</p><button className="hx-primary-action" onClick={close}>Close</button></>:<><div className="hx-assistant-progress" aria-hidden="true"><span style={{width:(step+1)*100/3+"%"}}/></div><p>Step {step+1} of 3</p><form onSubmit={next}>
 {step===0&&<><label>What would you like to build?<select aria-label="What would you like to build?" required value={service} onChange={e=>setService(e.target.value)}><option value="">Choose a service</option>{engineeringMenuGroups.map(group=><optgroup key={group.id} label={group.title}>{group.services.map(item=><option key={item}>{item}</option>)}</optgroup>)}<option>Other</option></select></label>{service==="Other"&&<label>Describe your service<input required maxLength={150} value={custom} onChange={e=>setCustom(e.target.value)}/></label>}</>}
 {step===1&&<><label>Tell us about the project<textarea aria-label="Tell us about the project" required rows={4} maxLength={1650} value={message} onChange={e=>setMessage(e.target.value)}/></label><label>Estimated budget (optional)<input maxLength={80} placeholder="e.g. £3,000 or $5,000" value={budget} onChange={e=>setBudget(e.target.value)}/></label><label>Preferred timeline (optional)<input maxLength={80} value={timeline} onChange={e=>setTimeline(e.target.value)} placeholder="e.g. Within 2 months"/></label></>}
 {step===2&&<><label>Name<input aria-label="Name" autoComplete="name" required maxLength={60} value={name} onChange={e=>setName(e.target.value)}/></label><label>Email<input aria-label="Email" type="email" autoComplete="email" required maxLength={100} value={email} onChange={e=>setEmail(e.target.value)}/></label><label>Company<input aria-label="Company" required maxLength={100} autoComplete="organization" value={company} onChange={e=>setCompany(e.target.value)}/></label><CountryPhone phone={phone} onPhone={setPhone} selected={country} onCountry={setCountry}/><p>We use your details to respond to this enquiry. {recipient&&"FormSubmit processes your request. "}<a href="/privacy-policy">Privacy policy</a>.</p></>}
 {error&&<p className="hx-assistant-error" role="alert">{error}</p>}<button className="hx-primary-action" type="submit" disabled={busy}>{busy?"Sending…":step===2?"Send project enquiry":"Continue"}</button>{step>0&&<button className="hx-secondary-action" type="button" disabled={busy} onClick={()=>{setError("");setStep(step-1)}}>Back</button>}</form><p style={{marginTop:10}}><a href="/book-a-demo">Use full enquiry form</a></p></>}
 </div></section>}
 <button type="button" ref={launcher} className="hx-assistant-launch" aria-expanded={open} aria-label={open?"Close project enquiry":"Let’s talk"} aria-controls={open?"hx-enquiry-assistant":undefined} onClick={()=>open?close():setOpen(true)}><img src={brandAssets.appleTouchIcon} alt="" width={32} height={32}/><Hand className="hx-assistant-wave" size={18} aria-hidden="true"/>{open?"Close":"Let's talk"}</button></aside>
}
