"use client";
import {PlanningAssessment} from "./PlanningAssessment";
import {websiteScopeQuestions,parseWebsiteScope,buildWebsiteScope,websiteQuoteHref} from "./website-scope";
export function WebsiteScopePlanner(){
 return <PlanningAssessment questions={websiteScopeQuestions} parse={parseWebsiteScope} build={buildWebsiteScope} quoteHref={websiteQuoteHref} filename="havocx-website-project-brief.txt" heading="Your website requirements" intro="Choose the closest answer to each question. No contact details or signup needed."/>;
}
