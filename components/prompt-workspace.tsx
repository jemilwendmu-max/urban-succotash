'use client'

import { useState, type FormEvent, type KeyboardEvent } from 'react'
import { Loader2, Sparkles } from 'lucide-react'
import { MAX_PROMPT_LENGTH, type Workspace } from '../lib/workspaces'

type Status = { type: 'idle' } | { type: 'loading' } | { type: 'error'; message: string }

export function PromptWorkspace({ workspace }: { workspace: Workspace }) {
  const [prompt, setPrompt] = useState('')
  const [aspectRatio, setAspectRatio] = useState(workspace.aspectRatios[0])
  const [status, setStatus] = useState<Status>({ type: 'idle' })

  async function submit() {
    if (!prompt.trim() || status.type === 'loading') return
    setStatus({ type: 'loading' })
    try {
      const res = await fetch('/api/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ workspace: workspace.id, prompt, aspectRatio }),
      })
      const data = (await res.json().catch(() => ({}))) as { error?: string }
      setStatus(res.ok ? { type: 'idle' } : { type: 'error', message: data.error ?? 'Generation failed.' })
    } catch {
      setStatus({ type: 'error', message: 'Could not reach the generation API.' })
    }
  }

  function handleSubmit(e: FormEvent) {
    e.preventDefault()
    void submit()
  }

  function handleKeyDown(e: KeyboardEvent<HTMLTextAreaElement>) {
    if (e.nativeEvent.isComposing || e.keyCode === 229) return
    if (e.key === 'Enter' && (e.metaKey || e.ctrlKey)) {
      e.preventDefault()
      void submit()
    }
  }

  const ratioClass = `frame-${aspectRatio.replace(/[.:]/g, '-')}`

  return (
    <section className="workspace" aria-labelledby="workspace-title">
      <header className="workspace-header">
        <p className="eyebrow">{workspace.kind === 'video' ? 'Motion' : 'Still'}</p>
        <h1 id="workspace-title">{workspace.name}</h1>
        <p className="muted">{workspace.summary}</p>
      </header>

      <div className="workspace-grid">
        <form className="panel" onSubmit={handleSubmit}>
          <label htmlFor="prompt" className="label">
            Prompt
          </label>
          <textarea
            id="prompt"
            className="textarea"
            rows={6}
            maxLength={MAX_PROMPT_LENGTH}
            placeholder={workspace.placeholder}
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
            onKeyDown={handleKeyDown}
          />
          <div className="char-count">
            {prompt.length} / {MAX_PROMPT_LENGTH}
          </div>

          <fieldset className="ratios">
            <legend className="label">Aspect ratio</legend>
            <div className="ratio-row">
              {workspace.aspectRatios.map((r) => (
                <label key={r} className="ratio-chip">
                  <input
                    type="radio"
                    name="aspect"
                    value={r}
                    checked={aspectRatio === r}
                    onChange={() => setAspectRatio(r)}
                  />
                  <span>{r}</span>
                </label>
              ))}
            </div>
          </fieldset>

          <button type="submit" className="button" disabled={!prompt.trim() || status.type === 'loading'}>
            {status.type === 'loading' ? (
              <Loader2 size={16} className="spin" aria-hidden="true" />
            ) : (
              <Sparkles size={16} aria-hidden="true" />
            )}
            Generate
          </button>

          {status.type === 'error' && (
            <p className="error" role="alert">
              {status.message}
            </p>
          )}
        </form>

        <div className="monitor" aria-label="Preview monitor">
          <div className={`frame ${ratioClass}`}>
            <span className="frame-label">{aspectRatio}</span>
            <span className="frame-empty">Output appears here once a model is connected.</span>
          </div>
        </div>
      </div>
    </section>
  )
}
