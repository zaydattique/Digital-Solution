export const buildBuyPath="/tools/build-versus-buy-software-assessment";
export const buildBuyQuestions=[
 {key:"fit",label:"How well do existing products cover your essential workflow?",options:[["full","Tested product covers essential tasks"],["partial","Some gaps; configuration may help"],["missing","Essential workflow cannot be supported"]]},
 {key:"control",label:"What data and operational control do you require?",options:[["standard","Standard access and export are sufficient"],["specific","Specific permissions, retention or export rules"],["ownership","Documented ownership or deployment constraints"]]},
 {key:"connections",label:"How must the software connect to existing systems?",options:[["standard","No integration or supported connectors"],["extension","Supported API or configuration work"],["bespoke","Nonstandard integration with complex rules"]]},
 {key:"timing",label:"When does the first usable solution need to be ready?",options:[["urgent","Immediately; interruption is costly"],["staged","A staged rollout is acceptable"],["flexible","Discovery and development time is available"]]},
 {key:"support",label:"Who will maintain the software after launch?",options:[["vendor","We need vendor-managed support"],["partner","We can fund a maintenance partner"],["internal","We have an accountable technical team"]]},
 {key:"economics",label:"Have you compared whole-life costs?",options:[["unknown","Not yet"],["product","Product appears affordable after a documented comparison"],["custom","Custom option warrants further cost investigation"]]},
] as const;
type Key=typeof buildBuyQuestions[number]["key"];
export type BuildBuy=Record<Key,string>;
export function parseBuildBuy(input:Record<string,unknown>):BuildBuy|null{
 const result={} as BuildBuy;
 for(const q of buildBuyQuestions){const value=input[q.key];if(typeof value!=="string"||!q.options.some(([key])=>key===value))return null;result[q.key]=value;}
 return result;
}
export function buildBuyBrief(a:BuildBuy){
 const gap=a.fit==="missing"||a.control==="ownership"||a.connections==="bespoke";
 const productFit=a.fit==="full"&&a.control==="standard"&&a.connections==="standard";
 const blocked=a.timing==="urgent"||a.support==="vendor"||a.economics==="unknown";
 const recommendation=productFit?"Evaluate the existing product first":gap&&!blocked?"Investigate a custom build alongside specialist products":gap?"Resolve the delivery or support constraints before committing":"Compare supported configuration with an existing product";
 const explanation=productFit?"A product that meets essential needs may avoid unnecessary development. Verify contractual and operational requirements before committing.":gap&&!blocked?"A significant requirement may justify bespoke engineering. Compare specialist products and a scoped prototype before making a commitment.":gap?"A material requirement gap exists, but cost evidence, delivery urgency or maintenance capacity needs to be resolved first. Consider a reversible interim solution.":"Test supported extensions and configuration with representative users before commissioning a replacement.";
 const requirements=["Document essential workflows and compare candidate products using the same criteria."];
 const checks=["Demonstrate the essential workflow with representative records and user roles."];
 if(a.fit!=="full"){requirements.push("Separate mandatory workflow gaps from optional enhancements.");checks.push("Prototype the highest-risk missing workflow and compare alternatives.");}
 if(a.control!=="standard"){requirements.push("Specify data ownership, access, retention, deployment and export obligations.");checks.push("Verify access restrictions, complete export and recovery with sample data.");}
 if(a.connections!=="standard"){requirements.push("Confirm API access, licensing, mappings and integration ownership.");checks.push("Test a failed or repeated integration operation and reconcile its outcome.");}
 if(a.timing==="urgent"){requirements.push("Plan a reversible interim workflow and phased adoption.");}
 else{requirements.push("Agree a discovery milestone and staged release acceptance criteria.");}
 requirements.push(a.support==="vendor"?"Require documented vendor support and escalation terms.":"Assign maintenance, security updates, incident response and handover ownership.");
 requirements.push(a.economics==="unknown"?"Gather comparable lifecycle cost evidence before selecting an approach.":"Compare licence, implementation, migration, support and exit costs over the same period.");
 checks.push("Review the exit plan, support agreement and actual costs before signing.");
 const brief=["Build vs buy software assessment",recommendation,explanation,"Decision requirements:",...requirements.map(x=>"- "+x),"Acceptance checks:",...checks.map(x=>"- "+x)].join("\n");
 return {recommendation,explanation,requirements,checks,brief};
}
export function buildBuyQuoteHref(a:BuildBuy){return "/book-a-demo?"+new URLSearchParams({assessment:"build-buy",...a}).toString();}
