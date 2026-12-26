import { NextResponse } from "next/server";
import { experimental_generateVideo as generateVideo, generateImage } from "ai";
import {
  getTool,
  IMAGE_ASPECT_RATIOS,
  IMAGE_VARIATIONS,
  MAX_REFERENCE_BYTES,
  VIDEO_ASPECT_RATIOS,
  videoDurations,
  type Tool,
} from "@/lib/tools";

export const runtime = "nodejs";
export const maxDuration = 300;

const MAX_PROMPT_LENGTH = 2000;

const MODELS = {
  image: "bfl/flux-2-pro",
  imageWithReference: "bfl/flux-kontext-pro",
  textToVideo: "google/veo-3.1-fast-generate-001",
  imageToVideo: "klingai/kling-v3.0-i2v",
  referenceToVideo: "alibaba/wan-v2.6-r2v",
} as const;

type Reference = { mediaType: string; base64: string };
type GeneratedFile = { mediaType: string; base64: string };

class RequestError extends Error {}

function parseReference(value: unknown, tool: Tool): Reference | undefined {
  if (value === undefined || value === null || value === "") {
    if (tool.referenceRequired) {
      throw new RequestError(`${tool.name} needs a reference ${tool.slug === "video-editor" ? "clip" : "image"}.`);
    }
    return undefined;
  }
  if (!tool.acceptsImage || typeof value !== "string") {
    throw new RequestError("This tool does not accept a reference file.");
  }
  const match = /^data:([a-z]+\/[a-z0-9.+-]+);base64,([A-Za-z0-9+/=]+)$/i.exec(value);
  if (!match) throw new RequestError("Reference must be a base64 data URL.");

  const [, mediaType, base64] = match;
  const expected = tool.slug === "video-editor" ? "video/" : "image/";
  if (!mediaType.toLowerCase().startsWith(expected)) {
    throw new RequestError(`Reference must be ${expected === "video/" ? "a video" : "an image"} file.`);
  }
  if (Math.floor((base64.length * 3) / 4) > MAX_REFERENCE_BYTES) {
    throw new RequestError("Reference file must be 3 MB or smaller.");
  }
  return { mediaType: mediaType.toLowerCase(), base64 };
}

function pick<T extends string | number>(value: unknown, allowed: readonly T[], fallback: T): T {
  return allowed.includes(value as T) ? (value as T) : fallback;
}

async function runImage(
  tool: Tool,
  prompt: string,
  aspectRatio: string,
  n: number,
  reference?: Reference,
): Promise<GeneratedFile[]> {
  const { images } = await generateImage({
    model: reference ? MODELS.imageWithReference : MODELS.image,
    prompt: reference ? { images: [reference.base64], text: prompt } : prompt,
    aspectRatio: aspectRatio as `${number}:${number}`,
    n,
  });
  return images.map((image) => ({ mediaType: image.mediaType, base64: image.base64 }));
}

async function runVideo(
  tool: Tool,
  prompt: string,
  aspectRatio: string,
  duration: number,
  reference?: Reference,
): Promise<GeneratedFile[]> {
  const { videos } =
    tool.slug === "image-to-video" && reference
      ? await generateVideo({
          model: MODELS.imageToVideo,
          prompt: { image: reference.base64, text: prompt },
          duration,
        })
      : tool.slug === "video-editor" && reference
        ? await generateVideo({
            model: MODELS.referenceToVideo,
            prompt,
            inputReferences: [
              { data: `data:${reference.mediaType};base64,${reference.base64}`, mediaType: reference.mediaType },
            ],
            aspectRatio: aspectRatio as `${number}:${number}`,
            duration,
          })
        : await generateVideo({
            model: MODELS.textToVideo,
            prompt,
            aspectRatio: aspectRatio as `${number}:${number}`,
            duration,
          });
  return videos.map((video) => ({ mediaType: video.mediaType, base64: video.base64 }));
}

export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Request body must be JSON." }, { status: 400 });
  }

  const input = (body ?? {}) as Record<string, unknown>;
  const tool = typeof input.tool === "string" ? getTool(input.tool) : undefined;
  const prompt = input.prompt;

  if (!tool) {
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

  try {
    const reference = parseReference(input.reference, tool);
    const text = prompt.trim();

    const files =
      tool.output === "image"
        ? await runImage(
            tool,
            text,
            pick(input.aspectRatio, IMAGE_ASPECT_RATIOS, "16:9"),
            pick(input.variations, IMAGE_VARIATIONS, 1),
            reference,
          )
        : await runVideo(
            tool,
            text,
            pick(input.aspectRatio, VIDEO_ASPECT_RATIOS, "16:9"),
            pick(input.duration, videoDurations(tool.slug), videoDurations(tool.slug)[0]),
            reference,
          );

    if (files.length === 0) {
      return NextResponse.json({ error: "The model returned no output." }, { status: 502 });
    }
    return NextResponse.json({ output: tool.output, files });
  } catch (error) {
    if (error instanceof RequestError) {
      return NextResponse.json({ error: error.message }, { status: 400 });
    }
    console.error("Generation failed:", error);
    const message = error instanceof Error ? error.message : "";
    if (/credit card|customer_verification_required/i.test(message)) {
      return NextResponse.json(
        {
          error:
            "AI Gateway is not enabled for this Vercel team yet. Add a credit card in the Vercel dashboard under AI Gateway, then try again.",
        },
        { status: 503 },
      );
    }
    return NextResponse.json(
      { error: "Generation failed. Try a different prompt or try again shortly." },
      { status: 502 },
    );
  }
}
