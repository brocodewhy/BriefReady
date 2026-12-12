import { z } from "zod";

export const RequirementSchema = z
  .object({
    id: z.string(),
    text: z.string(),
    category: z.enum([
      "pages", "features", "design", "content",
      "deadline", "budget", "tech", "other",
    ]),
    status: z.enum(["confirmed", "unclear", "missing"]),
    quote: z.string().nullable(),
    reason: z.string(),
    clarification: z.string().nullable(),
    flagged: z.boolean().optional(),
  })
  .refine(
    (r) =>
      r.status === "missing"
        ? r.quote === null
        : r.flagged === true || (r.quote !== null && r.quote.trim() !== ""),
    { message: "Confirmed and unclear items need a quote." }
  );

export const MissingDecisionSchema = z.object({
  id: z.string(),
  decision: z.string(),
  question: z.string(),
  reason: z.string(),
  // Impact scores arrive in Round 3, so this stays optional for now.
  impact: z
    .object({
      cost: z.number().int().min(1).max(5),
      scope: z.number().int().min(1).max(5),
      time: z.number().int().min(1).max(5),
    })
    .optional(),
});

export const AnalysisResultSchema = z.object({
  requirements: z.array(RequirementSchema),
  missingDecisions: z.array(MissingDecisionSchema),
});

export type Requirement = z.infer<typeof RequirementSchema>;
export type MissingDecision = z.infer<typeof MissingDecisionSchema>;
export type AnalysisResult = z.infer<typeof AnalysisResultSchema>;