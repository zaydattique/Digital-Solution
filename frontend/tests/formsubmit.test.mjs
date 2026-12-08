import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import ts from "typescript";

const source=await readFile(new URL("../src/lib/api/contact.ts",import.meta.url),"utf8");
const {outputText}=ts.transpileModule(source,{compilerOptions:{target:ts.ScriptTarget.ES2022,module:ts.ModuleKind.ESNext}});
const {submitContactRequest}=await import("data:text/javascript;base64,"+Buffer.from(outputText).toString("base64"));
const payload={name:"Test Person",email:"test@example.com",phone:"",company:"Example",service:"Web & Development",subService:"Custom Website Development",message:"A sample project."};

test("configured FormSubmit destination is called and only accepted responses succeed", async(t)=>{
  t.mock.method(globalThis,"fetch",async(url,options)=>{
    assert.equal(url,"https://formsubmit.co/ajax/test%40example.com");
    assert.equal(options.method,"POST");
    const body=JSON.parse(options.body);
    assert.equal(body.email,payload.email);
    assert.equal(body._subject,"HavocX project enquiry");
    return Response.json({success:"true",message:"Form submitted successfully"});
  });
  const old=globalThis.window;
  globalThis.window={setTimeout,clearTimeout};
  try {assert.equal((await submitContactRequest(payload,"test@example.com")).success,true);}
  finally {if(old===undefined)delete globalThis.window;else globalThis.window=old;}
});
test("activation, provider rejection and malformed response are not successful submissions",async(t)=>{
  const old=globalThis.window;
  globalThis.window={setTimeout,clearTimeout};
  const responses=[Response.json({success:"false"}),Response.json({success:"true",message:"Please activate your form"}),new Response("unavailable",{status:503}),Response.json({success:1})];
  t.mock.method(globalThis,"fetch",async()=>responses.shift());
  try {for(let i=0;i<4;i++)await assert.rejects(()=>submitContactRequest(payload,"test@example.com"),/could not accept/);}
  finally {if(old===undefined)delete globalThis.window;else globalThis.window=old;}
});
