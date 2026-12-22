import "server-only";
import {getPublishedContent} from "./published";
import {pageEditorialFromRows} from "./page-editorial";
export async function getPageEditorial(path:string){return pageEditorialFromRows(await getPublishedContent(),path);}
