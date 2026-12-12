"use client";
import {PlanningAssessment} from "./PlanningAssessment";
import {buildBuyQuestions,parseBuildBuy,buildBuyBrief,buildBuyQuoteHref} from "./build-buy";
export function BuildBuyAssessment(){return <PlanningAssessment questions={buildBuyQuestions} parse={parseBuildBuy} build={buildBuyBrief} quoteHref={buildBuyQuoteHref} filename="havocx-build-buy-decision-brief.txt" heading="Your software decision" intro="Choose the closest answer. The result compares approaches rather than automatically recommending a bespoke build."/>;}
