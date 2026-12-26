import { NextResponse } from "next/server";
import { getTool } from "@/lib/tools";

const MAX_PROMPT_LENGTH = 2000;

export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Request body must be JSON." }, { status: 400 });
  }

  const { tool, prompt } = (body ?? {}) as { tool?: unknown; prompt?: unknown };

  if (typeof tool !== "string" || !getTool(tool)) {
    return NextResponse.json({ error: "Unknown tool." }, { status: 400 });
  }
  if (typeof prompt !== "string" || prompt.trim().length === 0) {
    return NextResponse.json({ error: "Prompt is required." }, { status: 400 });
  }
  if (prompt.length > MAX_PROMPT_LENGTH) {
    return NextResponse.json(
      { error: `Prompt must be ${MAX_PROMPT_LENGTH} characters or fewer.` },
      { status: 400 },
    );
  }

  if (!process.env.GENERATION_API_URL) {
    return NextResponse.json(
      {
        error:
          "No inference server is configured. Set GENERATION_API_URL and implement the model adapter in app/api/generate/route.ts.",
      },
      { status: 503 },
    );
  }

  // Model-specific request/response mapping belongs here; this starter ships without one.
  return NextResponse.json(
    { error: "The model adapter has not been implemented yet." },
    { status: 501 },
  );
}
