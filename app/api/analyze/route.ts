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

async function* askModelStream(request: string): AsyncGenerator<string> {
  const stream = await getClient().chat.completions.create({
    model: "openai/gpt-oss-20b",
    temperature: 0,
    stream: true,
    messages: [
      { role: "system", content: SYSTEM_PROMPT },
      { role: "user", content: `Client request:\n"""\n${request}\n"""` },
    ],
  });

  let receivedFirstChunk = false;
  for await (const chunk of stream) {
    const content = chunk.choices[0]?.delta?.content;
    if (typeof content === "string" && content.length > 0) {
      if (!receivedFirstChunk) {
        receivedFirstChunk = true;
        yield "__FIRST_CHUNK__";
      }
      yield content;
    }
  }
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

  const wantsProgress = req.headers.get("accept")?.includes("text/event-stream")

  if (wantsProgress) {
    const encoder = new TextEncoder()
    let requestClosed = false

    const stream = new ReadableStream<Uint8Array>({
      async start(controller) {
        const send = (event: Record<string, unknown>) => {
          if (requestClosed) return
          controller.enqueue(encoder.encode(`data: ${JSON.stringify(event)}\n\n`))
        }

        send({ type: "progress", progress: 10, stage: "Brief received" })
        send({ type: "progress", progress: 20, stage: "AI analysis started" })

        try {
          for (let attempt = 1; attempt <= 2; attempt++) {
            let raw = ""
            let firstChunkSeen = false

            try {
              for await (const piece of askModelStream(request)) {
                if (piece === "__FIRST_CHUNK__") {
                  if (!firstChunkSeen) {
                    firstChunkSeen = true
                    send({ type: "progress", progress: 45, stage: "Requirements extracting" })
                  }
                } else {
                  raw += piece
                }
              }

              send({ type: "progress", progress: 65, stage: "Model response complete" })

              try {
                const parsed = AnalysisResultSchema.parse(extractJson(raw))
                send({ type: "progress", progress: 80, stage: "Result parsed" })

                const verified = verifyEvidence(request, parsed)
                send({ type: "progress", progress: 90, stage: "Quotes verified" })
                send({ type: "result", result: verified, progress: 100 })
                controller.close()
                return
              } catch {
                if (attempt === 2) {
                  send({ type: "error", error: "The AI returned an unusable answer. Please try again." })
                  controller.close()
                  return
                }
                send({ type: "progress", progress: 55, stage: "Retrying analysis" })
              }
            } catch (err) {
              const error = err instanceof OpenAI.APIError && err.status === 429
                ? "Rate limit reached. Please wait a moment and retry."
                : "The AI service is unavailable right now."
              send({ type: "error", error })
              controller.close()
              return
            }
          }
        } finally {
          requestClosed = true
        }
      },
      cancel() {
        requestClosed = true
      },
    })

    return new Response(stream, {
      headers: {
        "Content-Type": "text/event-stream",
        "Cache-Control": "no-cache, no-transform",
        Connection: "keep-alive",
      },
    })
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