import "server-only";
import {permanentRedirect,redirect} from "next/navigation";
import {getSiteSettings} from "@/src/lib/site";
import {redirectRules} from "./redirects";
export async function redirectRetiredPath(path:string){const rule=redirectRules(await getSiteSettings()).find(row=>row.source===path);if(rule){if(rule.permanent)permanentRedirect(rule.destination);redirect(rule.destination);}}
