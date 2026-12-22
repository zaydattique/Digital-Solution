import {engineeringMenuGroups,getServiceItemHref} from "@/src/features/services/data/services";
export const basePagePaths=["/","/about","/services","/portfolio","/process","/technologies","/industries","/insights","/guides","/reviews","/book-a-demo","/privacy-policy","/terms-of-service","/services/marketing-seo/technical-seo",
 ...engineeringMenuGroups.flatMap(g=>["/services/"+g.id,...g.services.map(s=>getServiceItemHref(s,g.id))])];
export const legacySearchPath=(path:string)=>/^\/services\/ai-automation(?:\/|$)/.test(path)||/^\/services\/development\/ai-product-development(?:\/|$)/.test(path)||(/^\/services\/marketing-seo(?:\/|$)/.test(path)&&path!=="/services/marketing-seo/technical-seo");
