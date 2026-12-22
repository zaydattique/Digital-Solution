export const workflowPath="/tools/workflow-automation-planner";
export const methodPath="/resources/workflow-automation-method";
export const currencies=["GBP","USD","PKR","EUR"] as const;
export type Currency=typeof currencies[number];
export type Step={name:string;frequency:number;minutes:number;people:number;hourly:number;reworkRate:number;reworkMinutes:number;reviewMinutes:number};
export type Scenario={steps:Step[];currency:Currency;setup:number;monthly:number;integration:"none"|"supported"|"complex";constraint:"standard"|"regulated"|"unique";existing:"unknown"|"fits"|"gap";manualOnly:boolean};
export const templates:Record<string,Step[]>=Object.fromEntries([
 ["Quote approvals","Prepare quote","Review and approve"],
 ["Stock reporting","Collect stock counts","Reconcile discrepancies"],
 ["Order reconciliation","Match orders","Review exceptions"],
 ["Scheduling","Collect availability","Confirm schedule"],
 ["CRM handover","Prepare account record","Review handover"]
].map(([name,a,b])=>[name,[a,b].map((label,i)=>({name:label,frequency:40,minutes:i?8:15,people:1,hourly:0,reworkRate:10,reworkMinutes:5,reviewMinutes:i?8:3}))]));
export function calculate(s:Scenario){
 const rows=s.steps.map(x=>{
  const base=x.frequency*(x.minutes+x.reworkRate/100*x.reworkMinutes)*x.people/60;
  const residual=x.frequency*x.reviewMinutes*x.people/60;
  return {base,residual,cost:base*x.hourly,saved:base-residual,value:(base-residual)*x.hourly};
 });
 const sum=(key:keyof typeof rows[number])=>rows.reduce((n,r)=>n+r[key],0);
 const gross=sum("value"),net=gross-s.monthly;
 return {hours:sum("base"),cost:sum("cost"),residual:sum("residual"),saved:sum("saved"),gross,net,payback:net>0?s.setup/net:null,year:12*net-s.setup};
}
export const briefFields=["Triggers","Steps and roles","Approvals and permissions","Systems and integrations","Data inputs","Outputs","Exceptions and recovery","Success metrics","Integration questions"] as const;
export type Brief=Record<typeof briefFields[number],string>;
export function makeBrief(s:Scenario):Brief{return {
 "Triggers":"Describe the event that starts the workflow.",
 "Steps and roles":s.steps.map((x,i)=>`${i+1}. ${x.name} (${x.people} people)`).join("\n"),
 "Approvals and permissions":"Identify the responsible reviewer and who may view or change records. Retain required human approvals.",
 "Systems and integrations":`Integration complexity: ${s.integration}. Name the systems and record owners.`,
 "Data inputs":"List required fields and validation rules.",
 "Outputs":"Describe the records, notifications or reports produced.",
 "Exceptions and recovery":"Specify failed transfers, duplicate records and escalation.",
 "Success metrics":"Define a baseline, target and measurement period.",
 "Integration questions":"Which APIs, permissions, limits and reconciliation methods are available?"
};}
export function decision(s:Scenario){
 if(s.manualOnly)return "No change for now. Keep the current process while mandatory manual constraints are reviewed.";
 if(s.existing==="fits"&&s.constraint==="standard")return "Evaluate existing SaaS first. Your stated requirements fit an available product.";
 if(s.constraint==="unique"&&s.existing==="gap")return "Explore custom product discovery. Confirm the gaps and ongoing ownership before commissioning.";
 if(s.integration==="supported")return "Evaluate integration or automation. Verify supported APIs and exception handling.";
 return "Compare the current process with existing SaaS and integration options. Confirm gaps before considering a custom build.";
}
export function csv(rows:string[][]){return rows.map(r=>r.map(v=>'"'+v.replace(/^[\s]*[=+\-@\t\r]/,"'$&").replaceAll('"','""')+'"').join(",")).join("\r\n");}
