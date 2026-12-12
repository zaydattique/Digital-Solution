import test from "node:test";
import assert from "node:assert/strict";
import {readFile} from "node:fs/promises";
import ts from "typescript";
const source=await readFile(new URL("../src/features/tools/build-buy.ts",import.meta.url),"utf8");
const {outputText}=ts.transpileModule(source,{compilerOptions:{target:ts.ScriptTarget.ES2022,module:ts.ModuleKind.ESNext}});
const {buildBuyQuestions,parseBuildBuy,buildBuyBrief,buildBuyQuoteHref}=await import("data:text/javascript;base64,"+Buffer.from(outputText).toString("base64"));
const suitable={fit:"full",control:"standard",connections:"standard",timing:"urgent",support:"vendor",economics:"product"};
test("every combination yields a bounded useful brief",()=>{
 let cases=[{}];for(const q of buildBuyQuestions)cases=cases.flatMap(a=>q.options.map(([key])=>({...a,[q.key]:key})));
 assert.equal(cases.length,729);
 for(const input of cases){const a=parseBuildBuy(input);assert.ok(a);const result=buildBuyBrief(a);assert.ok(result.brief.length<=1600);assert.ok(result.requirements.length>=4);assert.ok(result.checks.length>=2);}
});
test("product-first, unresolved constraints and custom investigation remain distinct",()=>{
 assert.match(buildBuyBrief(suitable).recommendation,/existing product first/);
 const gap={...suitable,fit:"missing",connections:"bespoke"};
 assert.match(buildBuyBrief(gap).recommendation,/Resolve/);
 assert.match(buildBuyBrief({...gap,timing:"staged",support:"partner",economics:"custom"}).recommendation,/custom build alongside specialist products/);
 assert.match(buildBuyBrief({...suitable,fit:"partial"}).recommendation,/supported configuration/);
 assert.equal(parseBuildBuy({...suitable,fit:["full"]}),null);
 assert.equal(parseBuildBuy({}),null);
 assert.doesNotMatch(buildBuyQuoteHref(parseBuildBuy({...suitable,private:"secret"})),/secret/);
});
