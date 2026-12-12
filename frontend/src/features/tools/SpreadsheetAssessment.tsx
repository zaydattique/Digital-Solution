"use client";
import {PlanningAssessment} from "./PlanningAssessment";
import {questions,parseAssessment,buildAssessment,assessmentQuoteHref} from "./spreadsheet-assessment";
export function SpreadsheetAssessment(){
 return <PlanningAssessment questions={questions} parse={parseAssessment} build={buildAssessment} quoteHref={assessmentQuoteHref} filename="havocx-spreadsheet-project-brief.txt" heading="Your current workflow" intro="Choose the closest answer to each question. No personal details or spreadsheet upload needed."/>;
}
