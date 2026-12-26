"use client";

import { useState, type ChangeEvent, type FormEvent } from "react";
import { Download, Info, Loader2, Sparkles } from "lucide-react";
import {
  IMAGE_ASPECT_RATIOS,
  IMAGE_VARIATIONS,
  MAX_REFERENCE_BYTES,
  VIDEO_ASPECT_RATIOS,
  videoDurations,
  type Tool,
} from "@/lib/tools";
import { ToolIcon } from "@/components/tool-icon";

type GeneratedFile = { mediaType: string; base64: string };

type Status =
  | { kind: "idle" }
  | { kind: "loading" }
  | { kind: "error"; message: string }
  | { kind: "done"; files: GeneratedFile[] };

function readAsDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(reader.error);
    reader.readAsDataURL(file);
  });
}

export function PromptWorkspace({ tool }: { tool: Tool }) {
  const isVideo = tool.output === "video";
  const aspectRatios: readonly string[] = isVideo ? VIDEO_ASPECT_RATIOS : IMAGE_ASPECT_RATIOS;
  const lengths: readonly number[] = isVideo ? videoDurations(tool.slug) : IMAGE_VARIATIONS;
  const referenceKind = tool.slug === "video-editor" ? "clip" : "image";

  const [prompt, setPrompt] = useState("");
  const [aspectRatio, setAspectRatio] = useState<string>(aspectRatios[0]);
  const [length, setLength] = useState<number>(lengths[0]);
  const [reference, setReference] = useState<File | null>(null);
  const [referenceError, setReferenceError] = useState<string | null>(null);
  const [status, setStatus] = useState<Status>({ kind: "idle" });

  function handleReferenceChange(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0] ?? null;
    if (file && file.size > MAX_REFERENCE_BYTES) {
      setReference(null);
      setReferenceError("File must be 3 MB or smaller.");
      event.target.value = "";
      return;
    }
    setReferenceError(null);
    setReference(file);
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!prompt.trim()) return;
    if (tool.referenceRequired && !reference) {
      setStatus({ kind: "error", message: `Add a reference ${referenceKind} first.` });
      return;
    }
    setStatus({ kind: "loading" });
    try {
      const response = await fetch("/api/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          tool: tool.slug,
          prompt,
          aspectRatio,
          ...(isVideo ? { duration: length } : { variations: length }),
          reference: reference ? await readAsDataUrl(reference) : undefined,
        }),
      });
      const data = (await response.json().catch(() => ({}))) as {
        error?: string;
        files?: GeneratedFile[];
      };
      if (!response.ok || !data.files?.length) {
        setStatus({
          kind: "error",
          message: data.error ?? `Generation failed with status ${response.status}.`,
        });
        return;
      }
      setStatus({ kind: "done", files: data.files });
    } catch {
      setStatus({ kind: "error", message: "Could not reach the generation API." });
    }
  }

  const isLoading = status.kind === "loading";

  return (
    <div className="workspace">
      <form className="panel" onSubmit={handleSubmit}>
        {tool.acceptsImage && (
          <div className="field">
            <label htmlFor="reference">
              Reference {referenceKind}
              {tool.referenceRequired ? "" : " (optional)"}
            </label>
            <input
              id="reference"
              type="file"
              accept={tool.slug === "video-editor" ? "video/*" : "image/*"}
              onChange={handleReferenceChange}
              aria-describedby="reference-hint"
            />
            <span id="reference-hint" className="field-hint">
              {referenceError ?? "Up to 3 MB."}
            </span>
          </div>
        )}

        <div className="field">
          <label htmlFor="prompt">Prompt</label>
          <textarea
            id="prompt"
            value={prompt}
            onChange={(event) => setPrompt(event.target.value)}
            placeholder={tool.placeholder}
            maxLength={2000}
            required
          />
          <span className="field-hint mono">{prompt.length} / 2000</span>
        </div>

        <div className="row">
          {!(tool.slug === "image-to-video") && (
            <div className="field">
              <label htmlFor="aspect">Aspect ratio</label>
              <select id="aspect" value={aspectRatio} onChange={(e) => setAspectRatio(e.target.value)}>
                {aspectRatios.map((ratio) => (
                  <option key={ratio}>{ratio}</option>
                ))}
              </select>
            </div>
          )}
          <div className="field">
            <label htmlFor="length">{isVideo ? "Duration" : "Variations"}</label>
            <select id="length" value={length} onChange={(e) => setLength(Number(e.target.value))}>
              {lengths.map((value) => (
                <option key={value} value={value}>
                  {isVideo ? `${value}s` : value}
                </option>
              ))}
            </select>
          </div>
        </div>

        <button type="submit" className="button" disabled={isLoading || !prompt.trim()}>
          {isLoading ? (
            <Loader2 size={16} className="spin" aria-hidden="true" />
          ) : (
            <Sparkles size={16} aria-hidden="true" />
          )}
          {isLoading ? "Generating" : "Generate"}
        </button>
      </form>

      <section className="panel" aria-labelledby="output-title" aria-busy={isLoading}>
        <h2 id="output-title" className="sr-only">
          Output
        </h2>
        {status.kind === "done" ? (
          <div className="results">
            {status.files.map((file, index) => {
              const src = `data:${file.mediaType};base64,${file.base64}`;
              const extension = file.mediaType.split("/")[1] ?? (isVideo ? "mp4" : "png");
              return (
                <figure key={index} className="result">
                  {file.mediaType.startsWith("video/") ? (
                    <video src={src} controls loop playsInline className="result-media" />
                  ) : (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={src} alt={`Generated result ${index + 1} for: ${prompt}`} className="result-media" />
                  )}
                  <a className="result-download" href={src} download={`${tool.slug}-${index + 1}.${extension}`}>
                    <Download size={14} aria-hidden="true" />
                    Download
                  </a>
                </figure>
              );
            })}
          </div>
        ) : (
          <div className="viewer">
            {isLoading ? (
              <Loader2 size={28} className="spin" aria-hidden="true" />
            ) : (
              <ToolIcon slug={tool.slug} size={28} />
            )}
            <p>
              {isLoading
                ? isVideo
                  ? "Rendering your clip. Video can take a few minutes."
                  : "Rendering your frames."
                : `Your ${isVideo ? "clip" : "frames"} will appear here.`}
            </p>
          </div>
        )}
        <div className="timecode mono" aria-hidden="true">
          <span>00:00:00:00</span>
          <span>{isVideo ? "24 fps" : "still"}</span>
        </div>
        <div aria-live="polite">
          {status.kind === "error" && (
            <div className="status" role="status">
              <Info size={16} aria-hidden="true" />
              <span>{status.message}</span>
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
