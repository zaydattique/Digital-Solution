import {notFound} from "next/navigation";
import {redirectRetiredPath} from "@/src/features/content/redirect-server";
export default async function RetiredRoute({params}:{params:Promise<{retired:string[]}>}){const {retired}=await params;await redirectRetiredPath("/"+retired.join("/"));notFound();}
