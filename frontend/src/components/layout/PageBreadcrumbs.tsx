import {absoluteUrl} from "@/src/lib/seo";
export function PageBreadcrumbs({path,title}:{path:string;title:string}){
 if(path==="/")return null;
 const parts=path.split("/").filter(Boolean);
 const parent=parts.length>1&&!["resources","tools"].includes(parts[0])?"/"+parts.slice(0,-1).join("/"):null;
 const parentLabel=parent?parts[parts.length-2].replaceAll("-"," "):"";
 const items=[{name:"Home",path:"/"},...(parent?[{name:parentLabel.charAt(0).toUpperCase()+parentLabel.slice(1),path:parent}]:[]),{name:title,path}];
 const data={"@context":"https://schema.org","@type":"BreadcrumbList",itemListElement:items.map((item,i)=>({"@type":"ListItem",position:i+1,name:item.name,item:absoluteUrl(item.path)}))};
 return <><nav className="hx-guide-breadcrumbs" aria-label="Breadcrumb">{items.map((item,i)=><span key={item.path}>{i>0&&<span aria-hidden="true"> / </span>}{i===items.length-1?<span aria-current="page">{item.name}</span>:<a href={item.path}>{item.name}</a>}</span>)}</nav><script type="application/ld+json" dangerouslySetInnerHTML={{__html:JSON.stringify(data).replace(/</g,"\\u003c")}}/></>;
}
