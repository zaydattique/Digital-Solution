import test from "node:test";
import assert from "node:assert/strict";
import {readFile} from "node:fs/promises";
import ts from "typescript";
const source=await readFile(new URL("../src/features/tools/website-scope.ts",import.meta.url),"utf8");
const {outputText}=ts.transpileModule(source,{compilerOptions:{target:ts.ScriptTarget.ES2022,module:ts.ModuleKind.ESNext}});
const {websiteScopeQuestions,parseWebsiteScope,buildWebsiteScope,websiteService,websiteQuoteHref}=await import("data:text/javascript;base64,"+Buffer.from(outputText).toString("base64"));
test("every supported combination produces a bounded quote-ready brief",()=>{
 let combinations=[{}];
 for(const q of websiteScopeQuestions)combinations=combinations.flatMap(a=>q.options.map(([key])=>({...a,[q.key]:key})));
 assert.equal(combinations.length,729);
 for(const input of combinations){const a=parseWebsiteScope(input);assert.ok(a);const result=buildWebsiteScope(a);assert.ok(result.brief.length<=1600);assert.ok(result.requirements.length>=3);assert.ok(result.checks.length>=2);assert.equal(websiteService(a),a.goal==="commerce"?"E-commerce Development":"Custom Website Development");}
});
test("scope handoff rejects invalid values and ignores arbitrary data",()=>{
 const a={goal:"commerce",pages:"catalogue",content:"migration",systems:"operations",launch:"move",market:"US"};
 assert.equal(parseWebsiteScope({...a,goal:["commerce"]}),null);assert.equal(parseWebsiteScope({}),null);
 assert.deepEqual(parseWebsiteScope({...a,extra:"private"}),a);
 assert.match(buildWebsiteScope(a).brief,/redirects/);assert.match(buildWebsiteScope(a).brief,/payment failure/);
 assert.doesNotMatch(websiteQuoteHref(parseWebsiteScope({...a,extra:"private"})),/private/);
});
