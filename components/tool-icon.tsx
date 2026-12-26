import { Film, Image as ImageIcon, Images, Scissors, UserRound, Clapperboard } from "lucide-react";
import type { ToolSlug } from "@/lib/tools";

const icons = {
  "ai-video": Film,
  "ai-images": ImageIcon,
  "image-to-video": Images,
  "character-studio": UserRound,
  "short-drama": Clapperboard,
  "video-editor": Scissors,
} satisfies Record<ToolSlug, typeof Film>;

export function ToolIcon({ slug, size = 20 }: { slug: ToolSlug; size?: number }) {
  const Icon = icons[slug];
  return <Icon size={size} aria-hidden="true" />;
}
