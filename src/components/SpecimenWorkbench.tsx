import { useState } from 'react'
import { ArrowUpRight } from 'lucide-react'
import { TYPEFACE_RELEASES, type TypefaceRelease } from '../data/profile'

export function SpecimenWorkbench() {
  const [selected, setSelected] = useState<TypefaceRelease>(TYPEFACE_RELEASES[0])
  const [sampleText, setSampleText] = useState<string>(TYPEFACE_RELEASES[0].sampleText)
  const [fontSize, setFontSize] = useState<number>(52)
  const [tracking, setTracking] = useState<number>(TYPEFACE_RELEASES[0].defaultTracking)

  const handleSelect = (release: TypefaceRelease) => {
    setSelected(release)
    setSampleText(release.sampleText)
    setTracking(release.defaultTracking)
  }

  return (
    <div className="border border-[var(--rule)] bg-[var(--surface)]">
      {/* Release Selector Row */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 border-b border-[var(--rule)]">
        {TYPEFACE_RELEASES.map((release, index) => {
          const isActive = release.id === selected.id
          return (
            <button
              key={release.id}
              type="button"
              onClick={() => handleSelect(release)}
              className={`text-left px-4 py-3.5 transition-colors cursor-pointer border-b lg:border-b-0 border-r border-[var(--rule)] last:border-r-0 ${
                index === TYPEFACE_RELEASES.length - 1 ? 'col-span-2 sm:col-span-1' : ''
              } ${
                isActive
                  ? 'bg-[var(--ink)] text-[var(--canvas)]'
                  : 'bg-transparent text-[var(--ink)] hover:bg-[var(--surface-subtle)]'
              }`}
            >
              <div className="text-sm font-medium leading-snug">{release.name}</div>
              <div
                className={`font-mono-tech text-[11px] mt-1 ${
                  isActive ? 'text-[var(--canvas)]/75' : 'text-[var(--ink-muted)]'
                }`}
              >
                {release.foundry}
              </div>
            </button>
          )
        })}
      </div>

      {/* Controls Bar */}
      <div className="flex flex-wrap items-center justify-between gap-4 px-4 sm:px-6 py-3 border-b border-[var(--rule)] bg-[var(--surface-subtle)]/40">
        <div className="flex flex-wrap items-center gap-5">
          <label className="flex items-center gap-2.5 text-xs font-mono-tech text-[var(--ink-secondary)]">
            <span>Size {fontSize}px</span>
            <input
              type="range"
              min={28}
              max={84}
              value={fontSize}
              onChange={(e) => setFontSize(Number(e.target.value))}
              className="w-24 accent-[var(--accent)] cursor-pointer"
            />
          </label>

          <label className="flex items-center gap-2.5 text-xs font-mono-tech text-[var(--ink-secondary)]">
            <span>Tracking {tracking >= 0 ? `+${tracking.toFixed(2)}` : tracking.toFixed(2)}em</span>
            <input
              type="range"
              min={-0.06}
              max={0.14}
              step={0.01}
              value={tracking}
              onChange={(e) => setTracking(Number(e.target.value))}
              className="w-24 accent-[var(--accent)] cursor-pointer"
            />
          </label>
        </div>

        <a
          href={selected.url}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1.5 text-xs font-mono-tech text-[var(--accent)] hover:underline underline-offset-4 py-1"
        >
          View at {selected.foundry}
          <ArrowUpRight className="w-3.5 h-3.5" />
        </a>
      </div>

      {/* Editable Live Specimen Area */}
      <div className="px-4 sm:px-6 py-8 sm:py-10">
        <label htmlFor="specimen-input" className="sr-only">
          Type custom specimen text
        </label>
        <input
          id="specimen-input"
          type="text"
          value={sampleText}
          onChange={(e) => setSampleText(e.target.value)}
          aria-label="Live specimen text preview"
          style={{
            fontSize: `clamp(28px, ${fontSize * 0.72}px + 1.2vw, ${fontSize}px)`,
            letterSpacing: `${tracking}em`,
            fontWeight: selected.defaultWeight,
          }}
          className={`w-full bg-transparent text-[var(--ink)] leading-[1.12] focus:outline-none border-b border-transparent focus:border-[var(--accent)] pb-2 transition-colors ${
            selected.useSerifDisplay ? 'font-serif-display' : ''
          } ${selected.useItalic ? 'italic' : ''}`}
        />

        <div className="mt-5 flex flex-wrap items-center justify-between gap-3 text-sm text-[var(--ink-secondary)]">
          <p className="max-w-2xl">{selected.note}</p>
          <span className="font-mono-tech text-xs text-[var(--ink-muted)]">
            {selected.classification} · Editable preview
          </span>
        </div>
      </div>
    </div>
  )
}
