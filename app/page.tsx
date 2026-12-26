import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { tools } from "@/lib/tools";
import { ToolIcon } from "@/components/tool-icon";

export default function DashboardPage() {
  return (
    <>
      <section className="hero" aria-labelledby="hero-title">
        <Image
          src="/images/hero-still.png"
          alt="A lone figure on a rain-soaked street under warm streetlight"
          fill
          priority
          sizes="(min-width: 900px) calc(100vw - 336px), 100vw"
        />
        <div className="hero-overlay">
          <span className="slate mono">
            <span>Scene 01</span>
            <span>Take 01</span>
          </span>
          <h1 id="hero-title">Direct the shot. Let the model roll camera.</h1>
          <p>
            A free, self-hostable studio for AI video, stills, characters and short drama. Connect your
            own inference server to start generating.
          </p>
        </div>
      </section>

      <section className="section" aria-labelledby="tools-title">
        <div className="section-head">
          <h2 id="tools-title">Workspaces</h2>
          <span>{tools.length} tools</span>
        </div>
        <div className="tool-grid">
          {tools.map((tool) => (
            <Link key={tool.slug} href={`/studio/${tool.slug}`} className="tool-card">
              <div className="tool-card-top">
                <ToolIcon slug={tool.slug} />
                <ArrowUpRight size={16} aria-hidden="true" />
              </div>
              <span className="tagline">{tool.tagline}</span>
              <h3>{tool.name}</h3>
              <p>{tool.description}</p>
            </Link>
          ))}
        </div>
      </section>
    </>
  );
}
