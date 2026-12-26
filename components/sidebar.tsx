"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Clapperboard, LayoutGrid } from "lucide-react";
import { tools } from "@/lib/tools";
import { ToolIcon } from "@/components/tool-icon";

export function Sidebar() {
  const pathname = usePathname();

  return (
    <aside className="sidebar">
      <Link href="/" className="brand">
        <span className="brand-mark" aria-hidden="true">
          <Clapperboard size={16} />
        </span>
        Cinematic AI
      </Link>
      <nav className="nav" aria-label="Studio">
        <Link href="/" className="nav-link" aria-current={pathname === "/" ? "page" : undefined}>
          <LayoutGrid size={16} aria-hidden="true" />
          Dashboard
        </Link>
        {tools.map((tool) => {
          const href = `/studio/${tool.slug}`;
          return (
            <Link
              key={tool.slug}
              href={href}
              className="nav-link"
              aria-current={pathname === href ? "page" : undefined}
            >
              <ToolIcon slug={tool.slug} size={16} />
              {tool.name}
            </Link>
          );
        })}
      </nav>
    </aside>
  );
}
