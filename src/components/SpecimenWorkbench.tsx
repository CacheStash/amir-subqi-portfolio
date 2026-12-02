import { useState } from 'react'
import { ArrowUpRight, Contrast } from 'lucide-react'
import { TYPEFACE_RELEASES, type TypefaceRelease } from '../data/profile'

type TextCase = 'none' | 'uppercase' | 'lowercase'

export function SpecimenWorkbench() {
  const [selected, setSelected] = useState<TypefaceRelease>(TYPEFACE_RELEASES[0])
  const [sampleText, setSampleText] = useState<string>(TYPEFACE_RELEASES[0].sampleText)
  const [fontSize, setFontSize] = useState<number>(72)
  const [tracking, setTracking] = useState<number>(TYPEFACE_RELEASES[0].defaultTracking)
  const [textCase, setTextCase] = useState<TextCase>('none')
  const [inverted, setInverted] = useState<boolean>(false)

  const handleSelect = (release: TypefaceRelease) => {
    setSelected(release)
    setSampleText(release.sampleText)
    setTracking(release.defaultTracking)
  }

  return (
    <div className="border border-[var(--rule)] bg-[var(--surface)] overflow-hidden">
      {/* Release Selector Row */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 border-b border-[var(--rule)]">
        {TYPEFACE_RELEASES.map((release, index) => {
          const isActive = release.id === selected.id
          return (
            <button
              key={release.id}
              type="button"
              onClick={() => handleSelect(release)}
              className={`text-left px-4 py-4 transition-colors cursor-pointer border-b lg:border-b-0 border-r border-[var(--rule)] last:border-r-0 ${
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
        <div className="flex flex-wrap items-center gap-4 sm:gap-5">
          <label className="flex items-center gap-2.5 text-xs font-mono-tech text-[var(--ink-secondary)]">
            <span>{fontSize}px</span>
            <input
              type="range"
              min={32}
              max={116}
              value={fontSize}
              onChange={(e) => setFontSize(Number(e.target.value))}
              className="w-24 accent-[var(--accent)] cursor-pointer"
            />
          </label>

          <label className="flex items-center gap-2.5 text-xs font-mono-tech text-[var(--ink-secondary)]">
            <span>{tracking >= 0 ? `+${tracking.toFixed(2)}` : tracking.toFixed(2)}em</span>
            <input
              type="range"
              min={-0.06}
              max={0.14}
              step={0.01}
              value={tracking}
              onChange={(e) => setTracking(Number(e.target.value))}
              className="w-20 accent-[var(--accent)] cursor-pointer"
            />
          </label>

          {/* Case Toggles */}
          <div className="inline-flex border border-[var(--rule)] bg-[var(--canvas)]">
            {(
              [
                ['uppercase', 'AA'],
                ['none', 'Aa'],
                ['lowercase', 'aa'],
              ] as Array<[TextCase, string]>
            ).map(([mode, label]) => (
              <button
                key={mode}
                type="button"
                onClick={() => setTextCase(mode)}
                className={`px-2.5 h-9 text-xs font-mono-tech transition-colors cursor-pointer ${
                  textCase === mode
                    ? 'bg-[var(--ink)] text-[var(--canvas)]'
                    : 'text-[var(--ink-secondary)] hover:text-[var(--ink)]'
                }`}
              >
                {label}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={() => setInverted((v) => !v)}
            aria-pressed={inverted}
            aria-label="Invert specimen paper and ink colors"
            className={`inline-flex items-center gap-1.5 px-3 h-9 text-xs font-mono-tech border transition-colors cursor-pointer ${
              inverted
                ? 'border-[var(--accent)] bg-[var(--accent)] text-[var(--on-accent)]'
                : 'border-[var(--rule)] text-[var(--ink-secondary)] hover:border-[var(--ink)]'
            }`}
          >
            <Contrast className="w-3.5 h-3.5" />
            <span>Invert</span>
          </button>
        </div>

        <a
          href={selected.url}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1.5 text-xs font-mono-tech text-[var(--accent)] hover:underline underline-offset-4 py-1"
        >
          License at {selected.foundry}
          <ArrowUpRight className="w-3.5 h-3.5" />
        </a>
      </div>

      {/* Monumental Editable Specimen Proof Sheet */}
      <div
        className={`px-5 sm:px-8 py-10 sm:py-14 transition-colors duration-200 ${
          inverted ? 'bg-[#0d0d0c] text-[#f2f0ea]' : 'bg-[var(--surface)] text-[var(--ink)]'
        }`}
      >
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
            fontSize: `clamp(30px, ${fontSize * 0.65}px + 1.8vw, ${fontSize}px)`,
            letterSpacing: `${tracking}em`,
            fontWeight: selected.defaultWeight,
            textTransform: textCase,
          }}
          className={`w-full bg-transparent leading-[1.06] focus:outline-none border-b border-transparent focus:border-[var(--accent)] pb-3 transition-colors ${
            selected.useSerifDisplay ? 'font-serif-display' : ''
          } ${selected.useItalic ? 'italic' : ''}`}
        />

        <div
          className={`mt-6 flex flex-wrap items-center justify-between gap-3 text-sm ${
            inverted ? 'text-[#a5a298]' : 'text-[var(--ink-secondary)]'
          }`}
        >
          <p className="max-w-2xl">{selected.note}</p>
          <span className="font-mono-tech text-xs opacity-75">
            {selected.classification} · Click text to type
          </span>
        </div>
      </div>
    </div>
  )
}
