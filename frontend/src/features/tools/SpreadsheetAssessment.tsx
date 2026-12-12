"use client";
import {useRef,useState,type FormEvent} from "react";
import {questions,parseAssessment,buildAssessment,assessmentQuoteHref,type Assessment} from "./spreadsheet-assessment";

export function SpreadsheetAssessment(){
 const [answers,setAnswers]=useState<Record<string,string>>({});
 const [completed,setCompleted]=useState<Assessment|null>(null);
 const output=useRef<HTMLElement>(null);
 const result=completed?buildAssessment(completed):null;
 function submit(event:FormEvent<HTMLFormElement>){
  event.preventDefault();
  const valid=parseAssessment(answers);
  if(valid){setCompleted(valid);output.current?.focus();}
 }
 function download(){
  if(!result)return;
  const url=URL.createObjectURL(new Blob([result.brief+"\n"],{type:"text/plain;charset=utf-8"}));
  const link=document.createElement("a");link.href=url;link.download="havocx-spreadsheet-project-brief.txt";link.click();setTimeout(()=>URL.revokeObjectURL(url),1000);
 }
 return <div className="hx-assessment-grid">
 <section aria-labelledby="assessment-questions"><h2 id="assessment-questions">Your current workflow</h2><p>Choose the closest answer to each question. No personal details or spreadsheet upload needed.</p>
 <form className="hx-assessment-form" onSubmit={submit}>
 {questions.map((q,i)=><div key={q.key} className="hx-assessment-field"><label htmlFor={"assessment-"+q.key}>{i+1}. {q.label}</label><select id={"assessment-"+q.key} name={q.key} required value={answers[q.key]||""} onChange={e=>{setAnswers(previous=>({...previous,[q.key]:e.target.value}));setCompleted(null);}}><option value="">Choose an answer</option>{q.options.map(([key,label])=><option key={key} value={key}>{label}</option>)}</select></div>)}
 <button className="hx-primary-action" type="submit">Generate my project brief</button><small>Answers are processed in your browser. Only the selected options are transferred if you open the enquiry form.</small>
 </form></section>
 <section className="hx-assessment-result" ref={output} tabIndex={-1} aria-labelledby="assessment-result-heading"><h2 id="assessment-result-heading">Your project brief</h2><div aria-live="polite">{result?<><h3>{result.recommendation}</h3><p>{result.explanation}</p><h3>Requirements to discuss</h3><ul>{result.requirements.map(item=><li key={item}>{item}</li>)}</ul><h3>Acceptance checks</h3><ul>{result.checks.map(item=><li key={item}>{item}</li>)}</ul><p>This is a preliminary planning aid, not a quote or a product suitability guarantee.</p></>:<p>Complete the five questions to see a suggested approach and concrete acceptance checks.</p>}</div>{result&&completed&&<div className="hx-assessment-actions"><button className="hx-secondary-action" type="button" onClick={download}>Download brief (.txt)</button><a className="hx-primary-action" href={assessmentQuoteHref(completed)}>Discuss this project</a></div>}</section>
 </div>;
}
