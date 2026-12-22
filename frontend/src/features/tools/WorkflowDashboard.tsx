"use client";
import {useState} from "react";
import {briefFields,currencies,csv,makeBrief,templates,type Brief,type Scenario,type Step} from "./workflow-planner";
import {compare,reportRows,type Alternatives} from "./workflow-dashboard";
const blank=():Step=>({name:"",frequency:0,minutes:0,people:1,hourly:0,reworkRate:0,reworkMinutes:0,reviewMinutes:0});
const init=():Scenario=>({steps:[blank()],currency:"GBP",setup:0,monthly:0,integration:"none",constraint:"standard",existing:"unknown",manualOnly:false});
const alt=()=>({setup:0,monthly:0,minutes:[0]});
const fields:[keyof Omit<Step,"name"|"reviewMinutes">,string,number,number][]=[
 ["frequency","Operations per month",0,1000000],["minutes","Minutes per operation",0,100000],["people","People involved",1,1000],["hourly","Loaded hourly cost per person",0,10000000],["reworkRate","Rework rate (%)",0,100],["reworkMinutes","Extra minutes per rework",0,100000]];
const num=(v:string,min:number,max:number)=>Math.min(max,Math.max(min,Number(v)||0));
export function WorkflowDashboard(){
 const [s,set]=useState(init),[a,setA]=useState<Alternatives>(()=>({saas:alt(),custom:alt()}));
 const [brief,setBrief]=useState<Brief|null>(null),[dirty,setDirty]=useState(false),[suggested,setSuggested]=useState<Brief|null>(null);
 const [chosen,setChosen]=useState(0),[example,setExample]=useState("");
 const change=()=>{if(brief)setDirty(true);};
 const update=(patch:Partial<Scenario>)=>{set(v=>({...v,...patch}));change();};
 const step=(i:number,patch:Partial<Step>)=>update({steps:s.steps.map((x,j)=>i===j?{...x,...patch}:x)});
 const changeAlt=(k:keyof Alternatives,patch:Partial<Alternatives[typeof k]>)=>{setA(v=>({...v,[k]:{...v[k],...patch}}));change();};
 const load=(name:string)=>{if(!templates[name])return;setExample(name);const steps=templates[name].map(x=>({...x}));update({steps});setA({saas:{...alt(),minutes:steps.map(x=>x.reviewMinutes)},custom:{...alt(),minutes:steps.map(x=>x.reviewMinutes)}});};
 const add=()=>{update({steps:[...s.steps,blank()]});setA(v=>({saas:{...v.saas,minutes:[...v.saas.minutes,0]},custom:{...v.custom,minutes:[...v.custom.minutes,0]}}));setChosen(s.steps.length);};
 const remove=(i:number)=>{update({steps:s.steps.filter((_,j)=>j!==i)});setA(v=>({saas:{...v.saas,minutes:v.saas.minutes.filter((_,j)=>i!==j)},custom:{...v.custom,minutes:v.custom.minutes.filter((_,j)=>i!==j)}}));setChosen(0);};
 const c=compare(s,a),fmt=(n:number)=>new Intl.NumberFormat("en-GB",{maximumFractionDigits:2}).format(n),money=(n:number)=>s.currency+" "+fmt(n);
 const valid=s.steps.every(x=>x.name.trim()&&x.frequency>0&&x.minutes>0&&x.hourly>0);
 const rows=reportRows(s,a,brief||makeBrief(s));
 const download=()=>{const url=URL.createObjectURL(new Blob([csv(rows)],{type:"text/csv;charset=utf-8"}));const link=document.createElement("a");link.href=url;link.download="workflow-decision-report.csv";link.click();URL.revokeObjectURL(url);};
 const maxNet=Math.max(Math.abs(c.saas.net),Math.abs(c.custom.net),1);
 const maxHours=Math.max(c.baseline.hours,c.saas.residual,c.custom.residual,1);
 const variants=[["Baseline",c.baseline,{setup:0,monthly:0}],["Existing SaaS",c.saas,a.saas],["Custom automation",c.custom,a.custom]] as const;
 return <div className="hx-workflow-dashboard">
 <div className="hx-workflow-workspace">
 <section><h2>Workflow steps</h2><p>Enter measured volumes and time. Use your own loaded hourly costs.</p>
 <label>Editable example<select value={example} onChange={e=>load(e.target.value)}><option value="">Choose an example</option>{Object.keys(templates).map(k=><option key={k}>{k}</option>)}</select></label>
 {example&&<p role="status">Example values are illustrative. Replace them with your own estimates.</p>}
 <div className="hx-step-picker" aria-label="Select workflow step">{s.steps.map((x,i)=><button key={i} type="button" aria-pressed={chosen===i} onClick={()=>setChosen(i)}>{i+1}. {x.name||"Untitled step"}</button>)}</div>
 {s.steps.map((x,i)=>chosen===i&&<fieldset key={i}><legend>Step {i+1}</legend><label>Step name<input value={x.name} maxLength={120} onChange={e=>step(i,{name:e.target.value})}/></label>
 <div className="hx-workflow-fields">{fields.map(([key,label,min,max])=><label key={key}>{label}<input type="number" min={min} max={max} step="any" value={x[key]} onChange={e=>step(i,{[key]:num(e.target.value,min,max)})}/></label>)}
 {(["saas","custom"] as const).map(k=><label key={k}>{k==="saas"?"SaaS":"Custom"} manual minutes per operation<input type="number" min="0" max="100000" step="any" value={a[k].minutes[i]??0} onChange={e=>changeAlt(k,{minutes:a[k].minutes.map((v,j)=>i===j?num(e.target.value,0,100000):v)})}/></label>)}</div>
 <button disabled={s.steps.length===1} type="button" onClick={()=>remove(i)}>Remove step</button></fieldset>)}
 <button type="button" disabled={s.steps.length>=20} onClick={add}>Add step</button></section>
 <section><h2>Scenario assumptions</h2><label>Currency<select value={s.currency} onChange={e=>update({currency:e.target.value as Scenario["currency"]})}>{currencies.map(v=><option key={v}>{v}</option>)}</select></label><p>Changing currency does not convert costs.</p>
 {(["saas","custom"] as const).map(k=><fieldset key={k}><legend>{k==="saas"?"Existing SaaS":"Custom automation"}</legend>{(["setup","monthly"] as const).map(f=><label key={f}>{f==="setup"?"One-time cost":"Monthly software and maintenance"} ({s.currency})<input type="number" min="0" max="1000000000" step="any" value={a[k][f]} onChange={e=>changeAlt(k,{[f]:num(e.target.value,0,1000000000)})}/></label>)}</fieldset>)}
 <label>Integration complexity<select value={s.integration} onChange={e=>update({integration:e.target.value as Scenario["integration"]})}><option value="none">Unknown or none</option><option value="supported">Supported interfaces</option><option value="complex">Complex</option></select></label>
 <label>Requirements<select value={s.constraint} onChange={e=>update({constraint:e.target.value as Scenario["constraint"]})}><option value="standard">Standard</option><option value="regulated">Sensitive decisions</option><option value="unique">Distinctive workflow</option></select></label>
 <label>Existing SaaS fit<select value={s.existing} onChange={e=>update({existing:e.target.value as Scenario["existing"]})}><option value="unknown">Unknown</option><option value="fits">Fits</option><option value="gap">Confirmed gaps</option></select></label>
 <label><input type="checkbox" checked={s.manualOnly} onChange={e=>update({manualOnly:e.target.checked})}/> Mandatory manual process prevents automation</label></section>
 </div>
 <section><h2>Decision report</h2>{!valid?<p role="status">Enter a name, monthly volume, time and hourly cost for each step to complete the comparison. Zero costs remain your inputs.</p>:<p>Estimated capacity value using your inputs.</p>}
 <div className="hx-report-table"><table><caption>Monthly and annual comparison</caption><thead><tr><th scope="col">Measure</th>{variants.map(([name])=><th scope="col" key={name}>{name}</th>)}</tr></thead><tbody>
 {[
 ["Monthly hours",...variants.map(([name,r])=>fmt(name==="Baseline"?r.hours:r.residual))],
 ["Monthly labour value",...variants.map(([name,r])=>money(name==="Baseline"?r.cost:r.cost-r.gross))],
 ["Setup cost",...variants.map(([, ,v])=>money(v.setup))],
 ["Monthly software",...variants.map(([, ,v])=>money(v.monthly))],
 ["Monthly net value",...variants.map(([,r])=>money(r.net))],
 ["Annual difference",...variants.map(([,r])=>money(r.year))],
 ["Payback",...variants.map(([name,r])=>name==="Baseline"?"Baseline":r.payback===null?"No positive net value":fmt(r.payback)+" months")]
 ].map(([label,...values])=><tr key={label}><th scope="row">{label}</th>{values.map((v,i)=><td key={i}>{v}</td>)}</tr>)}</tbody></table></div>
 <h3>Monthly capacity</h3><div className="hx-capacity-bars">{variants.map(([name,r])=>{const h=name==="Baseline"?r.hours:r.residual;return <div key={name}><span>{name} · {fmt(h)} hours</span><div aria-hidden="true"><i style={{width:100*h/maxHours+"%"}}/></div></div>})}</div>
 <h3>Monthly net capacity value</h3><div className="hx-net-bars">{(["saas","custom"] as const).map(k=><div key={k}><span>{k==="saas"?"Existing SaaS":"Custom automation"} · {money(c[k].net)}</span><div className="hx-net-track" aria-hidden="true"><i className={c[k].net<0?"negative":"positive"} style={{width:50*Math.abs(c[k].net)/maxNet+"%"}}/></div></div>)}</div>
 <h3>Net value sensitivity</h3><div className="hx-report-table"><table><thead><tr><th>Scenario</th><th>Base</th><th>25% less capacity</th><th>25% higher software cost</th></tr></thead><tbody>{(["saas","custom"] as const).map(k=><tr key={k}><th scope="row">{k}</th><td>{money(c[k].net)}</td><td>{money(c[k].gross*.75-a[k].monthly)}</td><td>{money(c[k].gross-a[k].monthly*1.25)}</td></tr>)}</tbody></table></div>
 <p>Hours include expected rework. Scenario hours use the manual minutes entered for each option. Net value subtracts monthly software costs from released capacity value. Annual difference also subtracts setup costs. Payback requires positive net value. Capacity is not guaranteed cash savings.</p>
 <h3>Decision considerations</h3><p>{s.manualOnly?"Keep the current process while mandatory controls prevent automation.":s.existing==="fits"&&s.constraint==="standard"?"Evaluate existing SaaS against your requirements.":s.constraint==="unique"&&s.existing==="gap"?"Investigate a custom product for the confirmed gaps.":s.integration==="supported"?"Investigate supported integrations.":"Validate existing software fit and integration options before commissioning a build."}</p>
 <p>Check adoption, data access, exceptions and integration recovery. Retain required human approvals.</p></section>
 <section><h2>Editable requirements brief</h2><button type="button" onClick={()=>{const next=makeBrief(s);if(brief){setSuggested(next);}else{setBrief(next);setDirty(false);}}}>{brief?"Review updated suggestions":"Generate brief"}</button>
 {dirty&&brief&&<p role="status">Inputs changed. Your edits are preserved. Review suggestions before updating the brief.</p>}
 {suggested&&brief&&<div><h3>Review suggested sections</h3>{briefFields.map(k=><div key={k}><h4>{k}</h4><p>{suggested[k]}</p><button type="button" onClick={()=>{setBrief({...brief,[k]:suggested[k]});setSuggested({...suggested,[k]:brief[k]});}}>Use suggestion for {k}</button></div>)}<button type="button" onClick={()=>{setSuggested(null);setDirty(false);}}>Finish review</button></div>}
 {brief&&<>{briefFields.map(k=><label key={k}>{k}<textarea rows={4} value={brief[k]} onChange={e=>setBrief({...brief,[k]:e.target.value})}/></label>)}<div className="hx-workflow-actions"><button type="button" onClick={download}>Download full CSV</button><button type="button" onClick={()=>window.print()}>Print decision report</button></div></>}
 <div className="hx-print-brief"><h2>Workflow decision report</h2><p>Currency {s.currency}. Estimates use stable monthly volumes and entered costs.</p><h3>Financial summary and assumptions</h3><table><tbody>{rows.slice(0,-briefFields.length).map((r,i)=><tr key={i}>{r.map((cell,j)=><td key={j}>{cell}</td>)}</tr>)}</tbody></table><h3>Requirements</h3>{brief&&briefFields.map(k=><section key={k}><h4>{k}</h4><p>{brief[k]}</p></section>)}</div></section>
 <p><a href="/services/development/custom-software-development">Custom software development</a> · <a href="/services/development/api-systems-integration">Systems integration</a> · <a href="/guides/replace-excel-spreadsheets-with-business-software">Spreadsheet migration guide</a> · <a href="/book-a-demo">Discuss a project</a></p>
 </div>;
}
