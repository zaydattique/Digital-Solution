import "server-only";
import {cache} from "react";
import {backendAddress} from "@/src/lib/site";
import {guides as defaults,type Guide} from "./data";
export const getPublishedGuides=cache(async():Promise<Guide[]>=>{
const endpoint=backendAddress("api/v1/guides");if(!endpoint)return defaults;
try{const response=await fetch(endpoint,{next:{revalidate:60,tags:["published-guides"]},signal:AbortSignal.timeout(3500)});if(!response.ok)return defaults;const result=await response.json() as {data?:Guide[]};if(!Array.isArray(result.data))return defaults;const merged=new Map(defaults.map(g=>[g.slug,g]));for(const guide of result.data)if(guide&&typeof guide.slug==="string"&&Array.isArray(guide.sections)&&Array.isArray(guide.sources))merged.set(guide.slug,guide);return [...merged.values()];}catch{return defaults;}
});
