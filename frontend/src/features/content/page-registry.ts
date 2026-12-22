import {workflowPath,methodPath} from "@/src/features/tools/workflow-planner";
import {engineeringMenuGroups,getServiceItemHref} from "@/src/features/services/data/services";
export const basePagePaths=["/editorial-policy","/tools/spreadsheet-replacement-assessment","/tools/website-development-scope-planner",workflowPath,methodPath,"/","/about","/services","/portfolio","/process","/technologies","/industries","/insights","/guides","/reviews","/book-a-demo","/privacy-policy","/terms-of-service","/services/marketing-seo/technical-seo",
 ...engineeringMenuGroups.flatMap(g=>["/services/"+g.id,...g.services.map(s=>getServiceItemHref(s,g.id))])];
export const legacySearchPath=(path:string)=>/^\/services\/ai-automation(?:\/|$)/.test(path)||/^\/services\/development\/ai-product-development(?:\/|$)/.test(path)||(/^\/services\/marketing-seo(?:\/|$)/.test(path)&&path!=="/services/marketing-seo/technical-seo");
