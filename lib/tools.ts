export type ToolSlug =
  | "ai-video"
  | "ai-images"
  | "image-to-video"
  | "character-studio"
  | "short-drama"
  | "video-editor";

export type Tool = {
  slug: ToolSlug;
  name: string;
  tagline: string;
  description: string;
  placeholder: string;
  output: "video" | "image";
  acceptsImage: boolean;
  referenceRequired?: boolean;
};

export const IMAGE_ASPECT_RATIOS = ["16:9", "21:9", "9:16", "1:1"] as const;
export const VIDEO_ASPECT_RATIOS = ["16:9", "9:16"] as const;
export const IMAGE_VARIATIONS = [1, 2, 4] as const;

export function videoDurations(slug: ToolSlug): readonly number[] {
  return slug === "ai-video" || slug === "short-drama" ? [4, 6, 8] : [5, 10];
}

export const MAX_REFERENCE_BYTES = 3 * 1024 * 1024;

export const tools: Tool[] = [
  {
    slug: "ai-video",
    name: "AI Video",
    tagline: "Text to moving picture",
    description: "Describe a shot and generate a short video clip from a text prompt.",
    placeholder: "Slow dolly-in on a lighthouse at dusk, waves crashing, warm lamp light, 35mm film grain",
    output: "video",
    acceptsImage: false,
  },
  {
    slug: "ai-images",
    name: "AI Images",
    tagline: "Stills, key art, frames",
    description: "Generate still frames, concept art and posters from a prompt.",
    placeholder: "Neon-lit noodle bar in the rain, low angle, anamorphic flare, teal and amber grade",
    output: "image",
    acceptsImage: false,
  },
  {
    slug: "image-to-video",
    name: "Image to Video",
    tagline: "Bring a still to life",
    description: "Upload a reference frame and describe the motion you want.",
    placeholder: "Camera pushes in slowly, hair moves in the wind, clouds drift behind",
    output: "video",
    acceptsImage: true,
    referenceRequired: true,
  },
  {
    slug: "character-studio",
    name: "Character Studio",
    tagline: "Consistent cast",
    description: "Define a character once and reuse them across shots.",
    placeholder: "Mara, late 30s, cropped silver hair, scar over left brow, worn leather flight jacket",
    output: "image",
    acceptsImage: true,
  },
  {
    slug: "short-drama",
    name: "Short Drama",
    tagline: "Scenes from a script",
    description: "Turn a short script into a sequence of storyboard shots.",
    placeholder: "INT. TRAIN CAR - NIGHT. Mara watches the window. A stranger sits opposite and slides her an envelope.",
    output: "video",
    acceptsImage: false,
  },
  {
    slug: "video-editor",
    name: "Video Editor",
    tagline: "Cut, grade, extend",
    description: "Describe edits to apply to an existing clip.",
    placeholder: "Trim the first two seconds, add a warm film grade, extend the final shot by three seconds",
    output: "video",
    acceptsImage: true,
    referenceRequired: true,
  },
];

export function getTool(slug: string): Tool | undefined {
  return tools.find((tool) => tool.slug === slug);
}
