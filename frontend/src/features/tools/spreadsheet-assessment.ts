export const spreadsheetGuide = "replace-excel-spreadsheets-with-business-software";
export const assessmentPath = "/tools/spreadsheet-replacement-assessment";

export const questions = [
 {key:"team",label:"How many people use the spreadsheet?",options:[["solo","Just me"],["small","2–5 people"],["large","6 or more people"]]},
 {key:"data",label:"How is the information organised?",options:[["simple","One simple table"],["linked","Several linked sheets or formulas"],["complex","Multiple workbooks with conflicting versions"]]},
 {key:"approvals",label:"How are changes and approvals managed?",options:[["none","No formal approval needed"],["manual","Manual checks or email approvals"],["audit","Assigned reviewers and recorded decisions"]]},
 {key:"access",label:"Who needs to see or edit the records?",options:[["same","Everyone has the same access"],["roles","Staff need different permissions"],["external","Customers or external partners need restricted access"]]},
 {key:"integration",label:"What other systems must it connect to?",options:[["none","No integration needed"],["export","Occasional import or export"],["sync","Regular integration with another system"]]},
] as const;
type QuestionKey = typeof questions[number]["key"];
export type Assessment = Record<QuestionKey,string>;

export function parseAssessment(input: Record<string,unknown>): Assessment|null {
 const result={} as Assessment;
 for(const question of questions){
  const value=input[question.key];
  if(typeof value!=="string"||!question.options.some(([key])=>key===value))return null;
  result[question.key]=value;
 }
 return result;
}
export function buildAssessment(a:Assessment){
 const advanced=a.access==="external"||a.integration==="sync"||a.data==="complex"||(a.approvals==="audit"&&a.access==="roles");
 const simple=a.team==="solo"&&a.data==="simple"&&a.approvals==="none"&&a.access==="same"&&a.integration==="none";
 const recommendation=advanced?"Evaluate a custom application or a specialist product":simple?"Improve the existing spreadsheet first":"Compare a configured workflow tool before commissioning custom software";
 const explanation=advanced?"Your selections indicate requirements that may need a purpose-built data model, controlled access or integrations. Test available specialist products against the actual workflow before deciding.":simple?"A single-user table without approvals, integrations or complex permissions may not justify custom software. Improve its structure and backup process first.":"A configurable workflow product may cover shared records and standard approvals. Prototype the most important workflow before choosing a custom build.";
 const requirements=["Identify the authoritative records, required fields and existing formulas."];
 const checks=["Reconcile imported record counts and sample values against a verified export."];
 if(a.team!=="solo"){requirements.push("Agree record ownership and concurrent editing rules.");checks.push("Test two staff members updating the same record.");}
 if(a.data!=="simple"){requirements.push("Map linked records, formula rules and duplicate handling.");checks.push("Verify derived values and duplicate detection using sample records.");}
 if(a.approvals!=="none"){requirements.push("Define reviewer roles, status transitions and decision history.");checks.push("Test approval, rejection and a request returned for clarification.");}
 if(a.access!=="same"){requirements.push("Define least-privilege access for each user role.");checks.push("Verify that a restricted account cannot view or change another user's records.");}
 if(a.access==="external")requirements.push("Separate customer or partner records from internal administration.");
 if(a.integration!=="none"){requirements.push(a.integration==="sync"?"Map the integration owner, failure handling and reconciliation.":"Specify the import/export format and validation.");checks.push("Test a rejected or repeated transfer without losing records.");}
 requirements.push("Agree backup, recovery and handover requirements.");
 const brief=["Spreadsheet replacement assessment",recommendation,explanation,"Selected requirements:",...requirements.map(x=>"- "+x),"Acceptance checks:",...checks.map(x=>"- "+x)].join("\n");
 return {recommendation,explanation,requirements,checks,brief};
}
export function assessmentQuoteHref(a:Assessment){
 return "/book-a-demo?"+new URLSearchParams({from:spreadsheetGuide,assessment:"spreadsheet",...a}).toString();
}
