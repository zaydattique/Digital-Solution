import {calculate,briefFields,type Brief,type Scenario,type Step} from "./workflow-planner";
export type Alternative={setup:number;monthly:number;minutes:number[]};
export type Alternatives={saas:Alternative;custom:Alternative};
export function compare(s:Scenario,a:Alternatives){
 const scenario=(alt:Alternative)=>calculate({...s,setup:alt.setup,monthly:alt.monthly,steps:s.steps.map((x,i)=>({...x,reviewMinutes:alt.minutes[i]??x.minutes}))});
 const baseline=calculate({...s,setup:0,monthly:0,steps:s.steps.map(x=>({...x,reviewMinutes:x.minutes+x.reworkRate/100*x.reworkMinutes}))});
 return {baseline,saas:scenario(a.saas),custom:scenario(a.custom)};
}
export function reportRows(s:Scenario,a:Alternatives,brief:Brief){
 const c=compare(s,a);
 return [
 ["Currency",s.currency],["Integration",s.integration],["Requirements",s.constraint],["SaaS fit",s.existing],["Manual constraint",String(s.manualOnly)],
 ["Scenario","Monthly hours","Monthly labour value","Setup","Monthly software","Monthly net value","Annual net difference","Payback months"],
 ...(["baseline","saas","custom"] as const).map(k=>{const r=c[k],alt=k==="baseline"?{setup:0,monthly:0}:a[k];return [k,String(k==="baseline"?r.hours:r.residual),String(k==="baseline"?r.cost:r.cost-r.gross),String(alt.setup),String(alt.monthly),String(r.net),String(r.year),r.payback===null?"Not applicable":String(r.payback)];}),
 ["Step","Monthly operations","Minutes","People","Hourly cost","Rework percent","Rework minutes","SaaS review minutes","Custom review minutes"],
 ...s.steps.map((x:Step,i)=>[x.name,String(x.frequency),String(x.minutes),String(x.people),String(x.hourly),String(x.reworkRate),String(x.reworkMinutes),String(a.saas.minutes[i]??x.minutes),String(a.custom.minutes[i]??x.minutes)]),
 ["Assumptions","Stable monthly volumes; all people share the entered time and hourly rate. Capacity value is not cash savings. Required approvals remain."],
 ["Sensitivity","25% lower released capacity","25% higher software cost"],
 ...(["saas","custom"] as const).map(k=>[k,String(c[k].gross*.75-a[k].monthly),String(c[k].gross-a[k].monthly*1.25)]),
 ["Risks","Validate adoption, access, exceptions, integrations and required human approvals."],
 ...briefFields.map(k=>[k,brief[k]])
 ];
}
