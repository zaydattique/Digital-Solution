import test from "node:test";
import assert from "node:assert/strict";
import {readFile} from "node:fs/promises";
import ts from "typescript";
const source=await readFile(new URL("../src/features/tools/spreadsheet-assessment.ts",import.meta.url),"utf8");
const {outputText}=ts.transpileModule(source,{compilerOptions:{target:ts.ScriptTarget.ES2022,module:ts.ModuleKind.ESNext}});
const {parseAssessment,buildAssessment,assessmentQuoteHref}=await import("data:text/javascript;base64,"+Buffer.from(outputText).toString("base64"));
const simple={team:"solo",data:"simple",approvals:"none",access:"same",integration:"none"};
test("assessment distinguishes simple, workflow and complex requirements",()=>{
 assert.match(buildAssessment(simple).recommendation,/spreadsheet first/);
 assert.match(buildAssessment({...simple,team:"small",approvals:"manual"}).recommendation,/workflow tool/);
 const result=buildAssessment({...simple,team:"large",data:"complex",access:"external",integration:"sync",approvals:"audit"});
 assert.match(result.recommendation,/custom application/);assert.match(result.brief,/restricted account/);assert.match(result.brief,/reconciliation/);assert.ok(result.brief.length<1600);
});
test("assessment rejects invalid and missing answers; quote links contain only validated keys",()=>{
 assert.equal(parseAssessment({...simple,team:["solo"]}),null);
 assert.equal(parseAssessment({...simple,data:"https://example.com"}),null);
 assert.equal(parseAssessment({}),null);
 const result=parseAssessment({...simple,unrelated:"private text"});assert.deepEqual(result,simple);
 const href=assessmentQuoteHref(result);assert.match(href,/assessment=spreadsheet/);assert.doesNotMatch(href,/private/);
});
