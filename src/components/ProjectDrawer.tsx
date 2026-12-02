import { useEffect } from 'react'
import { ArrowUpRight, X } from 'lucide-react'

export interface CaseSheetItem {
  id: string
  category: string
  title: string
  role: string
  year: string
  url?: string
  displayUrl?: string
  summary: string
  highlights: string[]
  stack: string[]
  glyphWatermark: string
}

interface ProjectDrawerProps {
  item: CaseSheetItem | null
  onClose: () => void
}

export function ProjectDrawer({ item, onClose }: ProjectDrawerProps) {
  useEffect(() => {
    if (!item) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [item, onClose])

  if (!item) return null

  return (
    <div
      className="fixed inset-0 z-[60] flex justify-end bg-black/55 backdrop-blur-[2px]"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label={`${item.title} details`}
    >
      <div
        className="w-full max-w-xl h-full bg-[var(--canvas)] text-[var(--ink)] border-l border-[var(--rule)] overflow-y-auto flex flex-col justify-between p-6 sm:p-10"
        onClick={(e) => e.stopPropagation()}
      >
        <div>
          <div className="flex items-center justify-between pb-6 border-b border-[var(--rule)]">
            <span className="font-mono-tech text-xs text-[var(--accent)]">
              {item.category} · {item.year}
            </span>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close detail sheet"
              className="w-10 h-10 flex items-center justify-center border border-[var(--rule)] text-[var(--ink)] hover:border-[var(--ink)] transition-colors cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {/* Specimen Header Visual */}
          <div className="mt-6 border border-[var(--rule)] bg-[#0d0d0c] text-[#f2f0ea] p-6 sm:p-8 relative overflow-hidden">
            <span
              className="font-serif-display italic text-[8rem] leading-none text-[#4d88ff]/20 absolute -right-4 -bottom-6 select-none pointer-events-none"
              aria-hidden="true"
            >
              {item.glyphWatermark}
            </span>
            <div className="relative z-10">
              <p className="font-mono-tech text-xs text-[#a5a298]">{item.role}</p>
              <h3 className="mt-2 text-3xl sm:text-4xl font-medium tracking-tight">{item.title}</h3>
            </div>
          </div>

          <p className="mt-6 text-base text-[var(--ink-secondary)] leading-relaxed">
            {item.summary}
          </p>

          <div className="mt-8 pt-6 border-t border-[var(--rule)]">
            <h4 className="font-mono-tech text-xs text-[var(--ink-muted)] mb-4">
              KEY DELIVERABLES &amp; ARCHITECTURE
            </h4>
            <ul className="space-y-3 text-sm text-[var(--ink)]">
              {item.highlights.map((h) => (
                <li key={h} className="flex items-start gap-3">
                  <span className="inline-block w-1.5 h-1.5 bg-[var(--accent)] mt-2 shrink-0" />
                  <span className="leading-relaxed">{h}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="mt-8 pt-6 border-t border-[var(--rule)]">
            <h4 className="font-mono-tech text-xs text-[var(--ink-muted)] mb-3">STACK &amp; CRAFT</h4>
            <div className="flex flex-wrap gap-2">
              {item.stack.map((tech) => (
                <span
                  key={tech}
                  className="font-mono-tech text-xs px-3 py-1.5 border border-[var(--rule)] bg-[var(--surface)] text-[var(--ink-secondary)]"
                >
                  {tech}
                </span>
              ))}
            </div>
          </div>
        </div>

        <div className="mt-10 pt-6 border-t border-[var(--rule)] flex items-center justify-between gap-4">
          {item.url ? (
            <a
              href={item.url}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 h-11 px-5 bg-[var(--accent)] text-[var(--on-accent)] text-sm font-medium hover:bg-[var(--accent-hover)] transition-colors"
            >
              Visit {item.displayUrl ?? item.title}
              <ArrowUpRight className="w-4 h-4" />
            </a>
          ) : (
            <span className="font-mono-tech text-xs text-[var(--ink-muted)]">
              Internal Foundry Engine
            </span>
          )}

          <button
            type="button"
            onClick={onClose}
            className="h-11 px-4 border border-[var(--rule)] text-xs font-mono-tech text-[var(--ink-secondary)] hover:border-[var(--ink)] hover:text-[var(--ink)] transition-colors cursor-pointer"
          >
            Close [ESC]
          </button>
        </div>
      </div>
    </div>
  )
}
