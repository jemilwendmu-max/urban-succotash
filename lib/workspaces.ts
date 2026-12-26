export type WorkspaceId = 'video' | 'images' | 'image-to-video' | 'character' | 'drama' | 'editor'

export type MediaKind = 'image' | 'video'

export interface Workspace {
  id: WorkspaceId
  name: string
  kind: MediaKind
  summary: string
  placeholder: string
  aspectRatios: string[]
}

export const WORKSPACES: Workspace[] = [
  {
    id: 'video',
    name: 'AI Video',
    kind: 'video',
    summary: 'Turn a written shot description into a short clip.',
    placeholder: 'Slow dolly through a rain-soaked neon alley at night, 35mm, shallow depth of field',
    aspectRatios: ['16:9', '9:16', '2.39:1'],
  },
  {
    id: 'images',
    name: 'AI Images',
    kind: 'image',
    summary: 'Generate stills, key art and storyboard frames.',
    placeholder: 'Portrait of a lighthouse keeper at dusk, tungsten window light, Kodak Portra palette',
    aspectRatios: ['1:1', '4:5', '16:9'],
  },
  {
    id: 'image-to-video',
    name: 'Image to Video',
    kind: 'video',
    summary: 'Animate a reference frame with a camera move.',
    placeholder: 'Gentle push-in, hair moving in the wind, clouds drifting behind',
    aspectRatios: ['16:9', '9:16'],
  },
  {
    id: 'character',
    name: 'Character Studio',
    kind: 'image',
    summary: 'Design consistent characters across scenes.',
    placeholder: 'Weathered detective, late 50s, grey trench coat, scar over left eyebrow',
    aspectRatios: ['1:1', '3:4'],
  },
  {
    id: 'drama',
    name: 'Short Drama',
    kind: 'video',
    summary: 'Sequence scenes into a short narrative.',
    placeholder: 'Scene 1: Two strangers share an umbrella at a bus stop. Neither speaks.',
    aspectRatios: ['9:16', '16:9'],
  },
  {
    id: 'editor',
    name: 'Video Editor',
    kind: 'video',
    summary: 'Describe cuts, grades and pacing for a clip.',
    placeholder: 'Tighten to 30 seconds, cut on the beat, teal-orange grade, fade to black',
    aspectRatios: ['16:9', '9:16', '1:1'],
  },
]

export const WORKSPACE_IDS = WORKSPACES.map((w) => w.id)

export const MAX_PROMPT_LENGTH = 2000
