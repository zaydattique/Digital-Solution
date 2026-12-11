import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import ts from "typescript";

const source=await readFile(new URL("../src/lib/api/contact.ts",import.meta.url),"utf8");
const {outputText}=ts.transpileModule(source,{compilerOptions:{target:ts.ScriptTarget.ES2022,module:ts.ModuleKind.ESNext}});
const {submitContactRequest}=await import("data:text/javascript;base64,"+Buffer.from(outputText).toString("base64"));
const payload={name:"Test Person",email:"test@example.com",phone:"",company:"Example",service:"Web & Development",subService:"Custom Website Development",message:"A sample project."};

test("only a successful persistent API response counts as received",async(t)=>{
 t.mock.method(globalThis,"fetch",async(url,options)=>{assert.equal(url,"/api/v1/contact");assert.equal(options.method,"POST");assert.deepEqual(JSON.parse(options.body),payload);return Response.json({success:true,data:{message:"Request received"}},{status:201});});
 const old=globalThis.window;globalThis.window={setTimeout,clearTimeout};try{assert.equal((await submitContactRequest(payload)).success,true);}finally{if(old===undefined)delete globalThis.window;else globalThis.window=old;}
});
test("rejected and malformed responses never display success",async(t)=>{
 const old=globalThis.window;globalThis.window={setTimeout,clearTimeout};
 const responses=[Response.json({success:false}),Response.json({success:"true"}),new Response("unavailable",{status:503}),Response.json({success:true},{status:503})];
 t.mock.method(globalThis,"fetch",async()=>responses.shift());
 try{for(let i=0;i<4;i++)await assert.rejects(()=>submitContactRequest(payload),/Something went wrong/);}finally{if(old===undefined)delete globalThis.window;else globalThis.window=old;}
});
