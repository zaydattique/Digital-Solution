import { z } from "zod";

const requiredText = (label: string, max: number) => z.string()
  .trim()
  .min(1, `${label} is required.`)
  .max(max, `${label} must be ${max} characters or fewer.`);

// Optional, bounded project context; no visitor identifier, full referrer URL or tracking cookie.
export const enquiryContextSchema = z.object({
  source: z.enum(["direct","google","bing","ai","other"]).optional(),
  channel: z.enum(["quote","assistant"]),
  guide: z.string().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/).max(110).optional(),
  guideMarket: z.enum(["UK","US"]).optional(),
  tool: z.enum(["spreadsheet-assessment","website-scope-planner"]).optional(),
  country: z.string().regex(/^[A-Z]{2}$/).optional(),
  currency: z.enum(["GBP","USD"]).optional(),
  budget: z.string().trim().max(80).optional(),
  timeline: z.string().trim().max(80).optional(),
}).strict();
export type EnquiryContext = z.infer<typeof enquiryContextSchema>;

export const contactRequestSchema = z.object({
  name: z.string()
    .trim()
    .min(1, "Name is required.")
    .max(60, "Name must be 60 characters or fewer.")
    .regex(/^[\p{L}\p{M} .'-]+$/u, "Name can only contain letters and name punctuation."),
  email: z.string().trim().email("A valid email is required.").max(100, "Email must be 100 characters or fewer."),
  phone: z.string().trim().max(25).refine(value => value === "" || /^\+?\d[\d ]{6,23}$/.test(value), "Invalid phone number."),
  company: requiredText("Company", 100),
  service: requiredText("Service", 100),
  subService: requiredText("Focus area", 150),
  message: requiredText("Project details", 2000),
  context: enquiryContextSchema.optional(),
}).strict();

export type ContactRequest = z.infer<typeof contactRequestSchema>;
