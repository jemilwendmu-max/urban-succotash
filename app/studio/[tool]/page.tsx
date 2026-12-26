import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getTool, tools } from "@/lib/tools";
import { PromptWorkspace } from "@/components/prompt-workspace";

type Props = { params: { tool: string } };

export function generateStaticParams() {
  return tools.map((tool) => ({ tool: tool.slug }));
}

export function generateMetadata({ params }: Props): Metadata {
  const tool = getTool(params.tool);
  return { title: tool ? `${tool.name} — Cinematic AI` : "Cinematic AI" };
}

export default function ToolPage({ params }: Props) {
  const tool = getTool(params.tool);
  if (!tool) notFound();

  return (
    <>
      <header className="workspace-head">
        <span className="tagline">{tool.tagline}</span>
        <h1>{tool.name}</h1>
        <p>{tool.description}</p>
      </header>
      <PromptWorkspace tool={tool} />
    </>
  );
}
