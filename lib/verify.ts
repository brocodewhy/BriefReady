import type { AnalysisResult } from "./analysis-schema";

// Make two pieces of text easy to compare:
// lowercase, straight quotes, single spaces.
function normalise(text: string): string {
  return text
    .toLowerCase()
    .replace(/[\u2018\u2019]/g, "'")
    .replace(/[\u201C\u201D]/g, '"')
    .replace(/\s+/g, " ")
    .trim();
}

// Remove punctuation from the start and end of a quote.
function stripEdges(text: string): string {
  return text.replace(/^[\s.,;:!?"'()-]+|[\s.,;:!?"'()-]+$/g, "");
}

export function verifyEvidence(
  request: string,
  result: AnalysisResult
): AnalysisResult {
  const haystack = normalise(request);

  const requirements = result.requirements.map((req) => {
    // Missing items have no quote, so there is nothing to check.
    if (req.status === "missing") return req;

    const needle = stripEdges(normalise(req.quote ?? ""));
    const found = needle.length > 0 && haystack.includes(needle);

    if (found) return req;

    // Quote not found: downgrade and flag.
    return {
      ...req,
      status: "unclear" as const,
      quote: null,
      flagged: true,
      reason: "Quote not found in original request",
    };
  });

  return { ...result, requirements };
}