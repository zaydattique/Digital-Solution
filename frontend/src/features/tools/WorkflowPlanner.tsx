"use client";
import {useState} from "react";
import {briefFields,calculate,currencies,csv,decision,makeBrief,templates,type Brief,type Scenario,type Step} from "./workflow-planner";

const emptyStep=():Step=>({name:"",frequency:0,minutes:0,people:1,hourly:0,reworkRate:0,reworkMinutes:0,reviewMinutes:0});
const initial=():Scenario=>({steps:[emptyStep()],currency:"GBP",setup:0,monthly:0,integration:"none",constraint:"standard",existing:"unknown",manualOnly:false});
const fields:[keyof Omit<Step,"name">,string,number,number][]=[
 ["frequency","Operations per month",0,1000000],["minutes","Minutes per operation",0,100000],
 ["people","People per operation",1,1000],["hourly","Loaded hourly cost per person",0,10000000],
 ["reworkRate","Operations needing rework (%)",0,100],["reworkMinutes","Extra minutes per reworked operation",0,100000],
 ["reviewMinutes","Scenario manual minutes per operation",0,100000]
];
const number=(v:string,min:number,max:number)=>Math.min(max,Math.max(min,Number(v)||0));
export function WorkflowPlanner(){
 const [s,set]=useState<Scenario>(initial),[brief,setBrief]=useState<Brief|null>(null),[template,setTemplate]=useState("");
 const result=calculate(s);
 const update=(patch:Partial<Scenario>)=>set(old=>({...old,...patch}));
 const step=(i:number,patch:Partial<Step>)=>update({steps:s.steps.map((x,j)=>i===j?{...x,...patch}:x)});
 const fmt=(n:number)=>new Intl.NumberFormat("en-GB",{maximumFractionDigits:2}).format(n);
 const money=(n:number)=>s.currency+" "+fmt(n);
 const download=()=>{
  if(!brief)return;
  const rows=[["Workflow requirements"],...briefFields.map(k=>[k,brief[k]]),["Currency",s.currency],["Monthly hours saved",String(result.saved)],["Monthly net value",String(result.net)],["Setup cost",String(s.setup)],["12-month difference",String(result.year)]];
  const url=URL.createObjectURL(new Blob([csv(rows)],{type:"text/csv;charset=utf-8"}));
  const a=document.createElement("a");a.href=url;a.download="workflow-requirements.csv";a.click();URL.revokeObjectURL(url);
 };
 return <div className="hx-workflow-planner">
 <section><h2>Workflow inputs</h2><p>Enter monthly volumes and your own estimates. Example templates contain editable sample volumes and times. Hourly costs start at zero until you enter them.</p>
 <label>Example template<select value={template} onChange={e=>{setTemplate(e.target.value);if(templates[e.target.value])update({steps:templates[e.target.value].map(x=>({...x}))});}}><option value="">Choose a template</option>{Object.keys(templates).map(k=><option key={k}>{k}</option>)}</select></label>
 <label>Currency<select value={s.currency} onChange={e=>update({currency:e.target.value as Scenario["currency"]})}>{currencies.map(c=><option key={c}>{c}</option>)}</select></label>
 <p>Changing currency changes the label only. Enter all costs in the selected currency.</p>
 {s.steps.map((x,i)=><fieldset key={i}><legend>Step {i+1}</legend>
 <label>Step name<input value={x.name} maxLength={120} onChange={e=>step(i,{name:e.target.value})}/></label>
 <div className="hx-workflow-fields">{fields.map(([key,label,min,max])=><label key={key}>{label}<input type="number" min={min} max={max} step="any" value={x[key]} onChange={e=>step(i,{[key]:number(e.target.value,min,max)})}/></label>)}</div>
 <button type="button" disabled={s.steps.length===1} onClick={()=>update({steps:s.steps.filter((_,j)=>i!==j)})}>Remove step</button></fieldset>)}
 <button type="button" disabled={s.steps.length>=20} onClick={()=>update({steps:[...s.steps,emptyStep()]})}>Add step</button></section>
 <section><h2>Scenario costs and constraints</h2><div className="hx-workflow-fields">
 {([["setup","One-time setup or build cost"],["monthly","Monthly software and maintenance cost"]] as const).map(([key,label])=><label key={key}>{label} ({s.currency})<input type="number" min="0" step="any" value={s[key]} onChange={e=>update({[key]:number(e.target.value,0,1000000000)})}/></label>)}
 <label>Integration complexity<select value={s.integration} onChange={e=>update({integration:e.target.value as Scenario["integration"]})}><option value="none">None or unknown</option><option value="supported">Supported interfaces</option><option value="complex">Complex or unsupported</option></select></label>
 <label>Requirements<select value={s.constraint} onChange={e=>update({constraint:e.target.value as Scenario["constraint"]})}><option value="standard">Standard</option><option value="regulated">Sensitive or regulated decisions</option><option value="unique">Distinctive workflow</option></select></label>
 <label>Existing SaaS fit<select value={s.existing} onChange={e=>update({existing:e.target.value as Scenario["existing"]})}><option value="unknown">Unknown</option><option value="fits">Fits requirements</option><option value="gap">Confirmed gaps</option></select></label>
 </div><label><input type="checkbox" checked={s.manualOnly} onChange={e=>update({manualOnly:e.target.checked})}/> Mandatory manual process currently prevents automation</label></section>
 <section aria-live="polite"><h2>Scenario results</h2><dl className="hx-workflow-results">
 {[
 ["Existing monthly hours",fmt(result.hours)],["Existing monthly labour cost",money(result.cost)],
 ["Scenario monthly manual hours",fmt(result.residual)],["Monthly hours released",fmt(result.saved)],
 ["Monthly capacity value",money(result.gross)],["Net monthly value after software costs",money(result.net)],
 ["One-time cost",money(s.setup)],["Simple payback",result.payback===null?"No positive net value":fmt(result.payback)+" months"],
 ["12-month difference",money(result.year)]
 ].map(([k,v])=><div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}</dl>
 <h3>Sensitivity</h3><p>If released capacity is 25% lower, net monthly value is {money(result.gross*.75-s.monthly)}. If software costs are 25% higher, it is {money(result.gross-s.monthly*1.25)}.</p>
 <p>Capacity value is an estimate of time available for other work. Cash savings require a real change in expenditure. Review exceptions, adoption, integration failures and data access before proceeding. Retain human approval for sensitive decisions.</p></section>
 <section><h2>Options to investigate</h2><p>{decision(s)}</p><ul><li>No change when the process is acceptable or mandatory controls prevent automation.</li><li>Existing SaaS when documented requirements fit a supported product.</li><li>Integration when supported interfaces can connect existing systems.</li><li>Custom product when verified gaps justify development and ongoing ownership.</li></ul>
 <p><a href="/services/development/custom-software-development">Custom software development</a> · <a href="/services/development/api-systems-integration">Systems integration</a> · <a href="/guides/replace-excel-spreadsheets-with-business-software">Spreadsheet migration guide</a></p></section>
 <section><h2>Requirements brief</h2><button type="button" onClick={()=>setBrief(makeBrief(s))}>{brief?"Regenerate brief":"Generate editable brief"}</button>
 {brief&&<><p>Review and edit each section before exporting. Regenerating replaces your edits.</p>{briefFields.map(k=><label key={k}>{k}<textarea rows={4} value={brief[k]} onChange={e=>setBrief({...brief,[k]:e.target.value})}/></label>)}
 <div className="hx-workflow-actions"><button type="button" onClick={download}>Download CSV</button><button type="button" onClick={()=>window.print()}>Print brief</button></div>
 <div className="hx-print-brief">{briefFields.map(k=><section key={k}><h2>{k}</h2><p>{brief[k]}</p></section>)}</div></>}
 <p><a href="/book-a-demo">Discuss a project</a></p></section>
 </div>;
}
