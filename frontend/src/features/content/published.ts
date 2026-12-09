import "server-only";
import {cache} from "react";
import {backendAddress} from "@/src/lib/site";
import type {PublicContentRow} from "./types";
export const getPublishedContent=cache(async():Promise<PublicContentRow[]>=>{const endpoint=backendAddress("api/v1/content");if(!endpoint)return [];try{const res=await fetch(endpoint,{next:{revalidate:60,tags:["published-content"]},signal:AbortSignal.timeout(3500)});if(!res.ok)return [];const data=await res.json() as {data?:PublicContentRow[]};return Array.isArray(data.data)?data.data:[];}catch{return [];}});
