import { NextResponse } from 'next/server'
import { MAX_PROMPT_LENGTH, WORKSPACES, type WorkspaceId } from '../../../lib/workspaces'

interface GenerateRequest {
  workspace: WorkspaceId
  prompt: string
  aspectRatio: string
}

function parseRequest(body: unknown): GenerateRequest | string {
  if (!body || typeof body !== 'object') return 'Request body must be a JSON object.'
  const { workspace, prompt, aspectRatio } = body as Record<string, unknown>

  const target = WORKSPACES.find((w) => w.id === workspace)
  if (!target) return 'Unknown workspace.'
  if (typeof prompt !== 'string' || prompt.trim().length === 0) return 'Prompt is required.'
  if (prompt.length > MAX_PROMPT_LENGTH) return `Prompt must be at most ${MAX_PROMPT_LENGTH} characters.`
  if (typeof aspectRatio !== 'string' || !target.aspectRatios.includes(aspectRatio)) {
    return 'Unsupported aspect ratio for this workspace.'
  }

  return { workspace: target.id, prompt: prompt.trim(), aspectRatio }
}

export async function POST(request: Request) {
  let body: unknown
  try {
    body = await request.json()
  } catch {
    return NextResponse.json({ error: 'Invalid JSON.' }, { status: 400 })
  }

  const parsed = parseRequest(body)
  if (typeof parsed === 'string') {
    return NextResponse.json({ error: parsed }, { status: 400 })
  }

  if (!process.env.GENERATION_API_URL) {
    return NextResponse.json(
      {
        error:
          'No inference server is connected. Set GENERATION_API_URL and implement the model adapter in app/api/generate/route.ts.',
      },
      { status: 501 },
    )
  }

  // Model-specific adapter goes here: forward `parsed` to GENERATION_API_URL and map the response.
  return NextResponse.json(
    { error: 'GENERATION_API_URL is set, but no model adapter has been implemented yet.' },
    { status: 501 },
  )
}
