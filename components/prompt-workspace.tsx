"use client";

import { useState, type FormEvent } from "react";
import { Info, Loader2, Sparkles } from "lucide-react";
import type { Tool } from "@/lib/tools";
import { ToolIcon } from "@/components/tool-icon";

type Status = { kind: "idle" } | { kind: "loading" } | { kind: "error"; message: string };

export function PromptWorkspace({ tool }: { tool: Tool }) {
  const [prompt, setPrompt] = useState("");
  const [status, setStatus] = useState<Status>({ kind: "idle" });

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!prompt.trim()) return;
    setStatus({ kind: "loading" });
    try {
      const response = await fetch("/api/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ tool: tool.slug, prompt }),
      });
      const data = (await response.json().catch(() => ({}))) as { error?: string };
      setStatus({
        kind: "error",
        message: data.error ?? `Generation failed with status ${response.status}.`,
      });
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
            <label htmlFor="reference">Reference {tool.slug === "video-editor" ? "clip" : "image"}</label>
            <input
              id="reference"
              type="file"
              accept={tool.slug === "video-editor" ? "video/*" : "image/*"}
            />
            <span className="field-hint">Uploads stay in your browser until a model adapter is connected.</span>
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
          <div className="field">
            <label htmlFor="aspect">Aspect ratio</label>
            <select id="aspect" defaultValue="16:9">
              <option>16:9</option>
              <option>2.39:1</option>
              <option>9:16</option>
              <option>1:1</option>
            </select>
          </div>
          <div className="field">
            <label htmlFor="length">{tool.output === "video" ? "Duration" : "Variations"}</label>
            <select id="length" defaultValue={tool.output === "video" ? "5s" : "4"}>
              {tool.output === "video" ? (
                <>
                  <option>3s</option>
                  <option>5s</option>
                  <option>10s</option>
                </>
              ) : (
                <>
                  <option>1</option>
                  <option>2</option>
                  <option>4</option>
                </>
              )}
            </select>
          </div>
        </div>

        <button type="submit" className="button" disabled={isLoading || !prompt.trim()}>
          {isLoading ? (
            <Loader2 size={16} className="spin" aria-hidden="true" />
          ) : (
            <Sparkles size={16} aria-hidden="true" />
          )}
          {isLoading ? "Sending" : "Generate"}
        </button>
      </form>

      <section className="panel" aria-labelledby="output-title">
        <h2 id="output-title" className="sr-only">
          Output
        </h2>
        <div className="viewer">
          <ToolIcon slug={tool.slug} size={28} />
          <p>Your {tool.output === "video" ? "clip" : "frames"} will appear here once a model is connected.</p>
        </div>
        <div className="timecode mono" aria-hidden="true">
          <span>00:00:00:00</span>
          <span>{tool.output === "video" ? "24 fps" : "still"}</span>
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
