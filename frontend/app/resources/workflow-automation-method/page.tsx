import {EditorialPage} from "@/src/components/layout/EditorialPage";
import {pageMetadata} from "@/src/lib/seo";
import {workflowPath,methodPath,briefFields} from "@/src/features/tools/workflow-planner";
const prompts:Record<typeof briefFields[number],string>={
 "Triggers":"What event starts the workflow? Who initiates it and how often?",
 "Steps and roles":"List each operation, owner, handoff and expected volume.",
 "Approvals and permissions":"Who approves sensitive decisions? Which roles can read, edit or approve?",
 "Systems and integrations":"List systems, record owners and supported interfaces.",
 "Data inputs":"List required fields, formats, validation and retention needs.",
 "Outputs":"Describe the resulting records, reports and notifications.",
 "Exceptions and recovery":"Describe duplicates, failed transfers, retries and escalation.",
 "Success metrics":"Specify baseline, target, measurement period and owner.",
 "Integration questions":"Confirm API access, limits, authentication and reconciliation."
};
export async function generateMetadata(){return pageMetadata(methodPath,"Workflow Automation Business Case and Requirements Template","A transparent method and blank procurement template for UK and US operators comparing manual workflows, SaaS, integrations and custom software.");}
export default function Method(){return <EditorialPage path={methodPath} label="" title="Workflow automation business case method" intro="Use this method to compare options with your own operational estimates. It is suitable for an initial UK or US procurement discussion." art="document" reading><article className="hx-subcontainer hx-editorial-body">
 <section><h2>Calculate the current workload</h2><p>For each step, multiply monthly operations by people involved and by the sum of normal minutes and rework rate times extra rework minutes. Divide by 60 for monthly hours. Multiply hours by the loaded hourly cost for labour value. Use the same currency for all costs.</p></section>
 <section><h2>Compare the scenario</h2><p>Multiply operations by people and residual manual minutes, then divide by 60. Subtract this from current hours and multiply by hourly cost. Sum across steps and subtract monthly software and maintenance costs. Simple payback is setup cost divided by positive monthly net value. The 12-month difference is twelve times net monthly value minus setup cost.</p><p>These figures assume stable volumes and costs. Capacity value is not a guaranteed cash saving. Include required approvals in residual time. Check sensitivity to lower adoption and higher maintenance costs.</p></section>
 <section><h2>Blank requirements template</h2>{briefFields.map(k=><section key={k}><h3>{k}</h3><p>{prompts[k]}</p></section>)}</section>
 <section><h2>Review access and integration</h2><p>Confirm permission boundaries and recovery procedures with the system owners. Reference <a href="https://cheatsheetseries.owasp.org/cheatsheets/Authorization_Cheat_Sheet.html">OWASP authorization guidance</a> and the <a href="https://csrc.nist.gov/Projects/ssdf">NIST Secure Software Development Framework</a> when defining technical review questions.</p></section>
 <p><a href={workflowPath}>Open the workflow planner</a></p>
 </article></EditorialPage>;}
