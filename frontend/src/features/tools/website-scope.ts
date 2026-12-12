export const websiteScopePath = "/tools/website-development-scope-planner";
export const websiteScopeQuestions = [
 {key:"goal",label:"What should the website achieve?",options:[["enquiries","Generate project or service enquiries"],["booking","Accept appointment or service bookings"],["commerce","Sell products online"]]},
 {key:"pages",label:"What content structure is needed?",options:[["small","A small set of core pages"],["catalogue","Service or product catalogue"],["locations","Multiple locations or content collections"]]},
 {key:"content",label:"Who will maintain the website content?",options:[["ready","Our content is ready; occasional updates"],["edit","Staff need a content editor"],["migration","Existing content needs to be migrated"]]},
 {key:"systems",label:"What other systems need to connect?",options:[["none","No separate integration"],["crm","CRM or email system"],["operations","Stock, scheduling or other operational system"]]},
 {key:"launch",label:"Is this a new site or replacement?",options:[["new","New website"],["redesign","Replace an existing website"],["move","Move to a different domain or platform"]]},
 {key:"market",label:"Which budget currency should the brief use?",options:[["UK","GBP (£)"],["US","USD ($)"],["other","Not decided (choose on enquiry)"]]},
] as const;
type ScopeKey=typeof websiteScopeQuestions[number]["key"];
export type WebsiteScope=Record<ScopeKey,string>;
export function parseWebsiteScope(input:Record<string,unknown>):WebsiteScope|null{
 const result={} as WebsiteScope;
 for(const q of websiteScopeQuestions){const value=input[q.key];if(typeof value!=="string"||!q.options.some(([key])=>key===value))return null;result[q.key]=value;}
 return result;
}
export function websiteService(a:WebsiteScope){return a.goal==="commerce"?"E-commerce Development":"Custom Website Development";}
export function buildWebsiteScope(a:WebsiteScope){
 const recommendation=a.goal==="commerce"?"E-commerce website scope":a.goal==="booking"?"Website with a booking workflow":"Enquiry-focused business website";
 const explanation="Start with one complete customer journey. Confirm requirements, responsibilities and acceptance checks before agreeing a price.";
 const requirements=["Define the navigation, accessible responsive layouts, metadata and contact details."];
 const checks=["Test the primary journey on mobile and desktop, including keyboard navigation and failure states."];
 if(a.goal==="commerce"){requirements.push("Define products, stock, delivery, taxes, checkout and refund rules.");checks.push("Verify a successful order, payment failure and unavailable item without a false confirmation.");}
 else if(a.goal==="booking"){requirements.push("Define services, availability, capacity, buffers and cancellation rules.");checks.push("Test concurrent requests, unavailable slots and confirmation only after reservation succeeds.");}
 else{requirements.push("Specify enquiry fields, routing, acknowledgement and lead storage.");checks.push("Verify a valid enquiry is saved and delivered; show a clear failure when submission fails.");}
 if(a.pages==="catalogue")requirements.push("Agree categories, searchable or filterable entries and unique detail URLs.");
 if(a.pages==="locations")requirements.push("Map location or collection content, reusable templates and ownership.");
 if(a.content!=="ready"){requirements.push("Define editing permissions and approved content imports.");checks.push("Verify a staff edit, preview and publish without exposing drafts.");}
 if(a.systems!=="none"){requirements.push(a.systems==="crm"?"Map CRM fields, consent and duplicate lead handling.":"Map system ownership, synchronisation, permissions and exception handling.");checks.push("Test a failed or repeated integration operation and reconcile the outcome.");}
 if(a.launch!=="new"){requirements.push("Inventory current URLs, content and redirects; plan a backup and rollback.");checks.push("Crawl old and new URLs, validate canonicals and redirects, and verify the main customer journey.");}
 requirements.push("Agree content ownership, hosting, maintenance and launch sign-off.");
 const brief=["Website development scope planner",recommendation,explanation,"Budget currency: "+(a.market==="US"?"USD":a.market==="UK"?"GBP":"Undecided"),"Requirements:",...requirements.map(x=>"- "+x),"Acceptance checks:",...checks.map(x=>"- "+x)].join("\n");
 return {recommendation,explanation,requirements,checks,brief};
}
export function websiteQuoteHref(a:WebsiteScope){return "/book-a-demo?"+new URLSearchParams({assessment:"website",...a}).toString();}
