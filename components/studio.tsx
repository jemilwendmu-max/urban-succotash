'use client'

import { useState } from 'react'
import { WORKSPACES, type WorkspaceId } from '../lib/workspaces'
import { Sidebar } from './sidebar'
import { PromptWorkspace } from './prompt-workspace'

export function Studio() {
  const [activeId, setActiveId] = useState<WorkspaceId>('video')
  const active = WORKSPACES.find((w) => w.id === activeId) ?? WORKSPACES[0]

  return (
    <div className="shell">
      <Sidebar activeId={active.id} onSelect={setActiveId} />
      <main className="main">
        <PromptWorkspace key={active.id} workspace={active} />
      </main>
    </div>
  )
}
