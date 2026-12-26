import { Clapperboard, Film, ImageIcon, Scissors, UserRound, Video, type LucideIcon } from 'lucide-react'
import { WORKSPACES, type WorkspaceId } from '../lib/workspaces'

const ICONS: Record<WorkspaceId, LucideIcon> = {
  video: Video,
  images: ImageIcon,
  'image-to-video': Film,
  character: UserRound,
  drama: Clapperboard,
  editor: Scissors,
}

interface SidebarProps {
  activeId: WorkspaceId
  onSelect: (id: WorkspaceId) => void
}

export function Sidebar({ activeId, onSelect }: SidebarProps) {
  return (
    <aside className="sidebar">
      <div className="brand">
        <span className="brand-mark" aria-hidden="true" />
        <span>Cinematic AI</span>
      </div>
      <nav aria-label="Workspaces">
        <ul className="nav-list">
          {WORKSPACES.map((w) => {
            const Icon = ICONS[w.id]
            const isActive = w.id === activeId
            return (
              <li key={w.id}>
                <button
                  type="button"
                  className="nav-item"
                  aria-current={isActive ? 'page' : undefined}
                  onClick={() => onSelect(w.id)}
                >
                  <Icon size={16} aria-hidden="true" />
                  <span>{w.name}</span>
                </button>
              </li>
            )
          })}
        </ul>
      </nav>
      <p className="sidebar-note">Free and self-hosted. No credits, no subscriptions.</p>
    </aside>
  )
}
