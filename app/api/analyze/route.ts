import OpenAI from "openai";
import { SYSTEM_PROMPT } from "@/lib/analysis-prompt";
import { AnalysisResultSchema } from "@/lib/analysis-schema";
import { verifyEvidence } from "@/lib/verify";

const MAX_CHARS = 5000;

function getClient() {
  return new OpenAI({
    apiKey: process.env.GROQ_API_KEY,
    baseURL: "https://api.groq.com/openai/v1",
  });
}

// Pull the JSON out of the AI's reply, even if it added ``` fences.
function extractJson(text: string): unknown {
  const start = text.indexOf("{");
  const end = text.lastIndexOf("}");
  if (start === -1 || end === -1) throw new Error("No JSON found");
  return JSON.parse(text.slice(start, end + 1));
}

async function askModel(request: string): Promise<string> {
  const res = await getClient().chat.completions.create({
    model: "openai/gpt-oss-20b",
    temperature: 0,
    messages: [
      { role: "system", content: SYSTEM_PROMPT },
      { role: "user", content: `Client request:\n"""\n${request}\n"""` },
    ],
  });
  return res.choices[0]?.message?.content ?? "";
}

export async function POST(req: Request) {
  // 1. Read and check the input.
  let request: string;
  try {
    const body = await req.json();
    request = typeof body.request === "string" ? body.request.trim() : "";
  } catch {
    return Response.json({ error: "Invalid request body." }, { status: 400 });
  }
  if (!request) {
    return Response.json({ error: "Request text is empty." }, { status: 400 });
  }
  if (request.length > MAX_CHARS) {
    return Response.json(
      { error: `Request is longer than ${MAX_CHARS} characters.` },
      { status: 400 }
    );
  }

  // 2. Ask the AI, and try once more if the answer is malformed.
  if (!process.env.GROQ_API_KEY) {
    return Response.json(
      { error: "Analysis is not configured: GROQ_API_KEY is missing from the server environment." },
      { status: 503 }
    );
  }

  try {
    for (let attempt = 1; attempt <= 2; attempt++) {
      const raw = await askModel(request);
      try {
        const parsed = AnalysisResultSchema.parse(extractJson(raw));
        // 3. Verify quotes against the original text.
        const verified = verifyEvidence(request, parsed);
        return Response.json(verified);
      } catch {
        // Malformed output: loop and try again (max 2 attempts).
      }
    }
    return Response.json(
      { error: "The AI returned an unusable answer. Please try again." },
      { status: 502 }
    );
  } catch (err) {
    if (err instanceof OpenAI.APIError && err.status === 429) {
      return Response.json(
        { error: "Rate limit reached. Please wait a moment and retry." },
        { status: 429 }
      );
    }
    return Response.json(
      { error: "The AI service is unavailable right now." },
      { status: 503 }
    );
  }
}