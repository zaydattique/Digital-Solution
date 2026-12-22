import {EditorialPage} from "@/src/components/layout/EditorialPage";
import {pageMetadata} from "@/src/lib/seo";
import {WorkflowDashboard} from "@/src/features/tools/WorkflowDashboard";
import {workflowPath,methodPath} from "@/src/features/tools/workflow-planner";
export async function generateMetadata(){return pageMetadata(workflowPath,"Workflow Automation Requirements and Payback Planner","Compare manual workflow costs, automation scenarios and custom software requirements with editable monthly estimates and a printable brief.");}
export default function WorkflowPage(){return <EditorialPage path={workflowPath} label="" title="Workflow automation planner" intro="Estimate the capacity a workflow could release, compare delivery options and prepare a requirements brief using your own inputs." art="data" reading><section className="hx-subcontainer hx-assessment"><WorkflowDashboard/><p><a href={methodPath}>Read the calculation method and blank requirements template</a></p></section></EditorialPage>;}
