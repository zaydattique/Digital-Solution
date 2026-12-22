export type TrafficSource="direct"|"google"|"bing"|"ai"|"other";
const choiceKey="havocx-analytics-consent",sourceKey="havocx-traffic-source";
export function analyticsAllowed(){try{return typeof window!=="undefined"&&localStorage.getItem(choiceKey)==="yes";}catch{return false;}}
export function setAnalyticsChoice(allowed:boolean){try{localStorage.setItem(choiceKey,allowed?"yes":"no");if(!allowed)sessionStorage.removeItem(sourceKey);}catch{}window.dispatchEvent(new Event("havocx-consent"));}
export function trafficSource():TrafficSource|undefined {try{if(!analyticsAllowed())return undefined;const value=sessionStorage.getItem(sourceKey);return value&&["direct","google","bing","ai","other"].includes(value)?value as TrafficSource:undefined;}catch{return undefined;}}
export function initialiseSource():TrafficSource{
 const prior=trafficSource();if(prior)return prior;
 let source:TrafficSource="direct";
 try{if(document.referrer){const host=new URL(document.referrer).hostname.toLowerCase();if(host!==location.hostname){
 if(/(^|\.)(chatgpt\.com|chat\.openai\.com|perplexity\.ai|claude\.ai|gemini\.google\.com|copilot\.microsoft\.com)$/.test(host))source="ai";
 else if(/(^|\.)google\.[a-z.]+$/.test(host))source="google";
 else if(/(^|\.)bing\.com$/.test(host))source="bing";
 else source="other";
 }}sessionStorage.setItem(sourceKey,source);}catch{}
 return source;
}
export function publicAnalyticsPath(path:string){return path==="/"||/^\/(?:about|services|portfolio|process|technologies|industries|insights|guides|reviews|book-a-demo|privacy-policy|terms-of-service|authors|editorial-policy|tools\/(?:workflow-automation-planner|spreadsheet-replacement-assessment|website-development-scope-planner)|resources\/workflow-automation-method)(?:\/[a-z0-9-]+){0,2}$/.test(path)&&!/^\/services\/(ai-automation|software-tools)(?:\/|$)/.test(path);}
