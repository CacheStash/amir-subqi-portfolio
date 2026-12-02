import { useEffect, useState } from 'react'
import { ArrowUpRight, Contrast } from 'lucide-react'
import { FOUNDRY_FONT_SPECS, fetchDisplayBuffer } from '../utils/displayMetricsLoader'

type TextCase = 'none' | 'uppercase' | 'lowercase'

interface RealSpecimen {
  id: string
  name: string
  foundry: 'Subqi Studio' | 'Bombastype Foundry'
  url: string
  classification: string
  sampleText: string
  fontKey: keyof typeof FOUNDRY_FONT_SPECS
  defaultTracking: number
  note: string
}

const REAL_SPECIMENS: RealSpecimen[] = [
  {
    id: 'rotten-banquet',
    name: 'Rotten Banquet',
    foundry: 'Subqi Studio',
    url: 'https://subqi.com',
    classification: 'Expressive Display',
    sampleText: 'Rotten Banquet',
    fontKey: 'rotten',
    defaultTracking: 0,
    note: 'Raw expressive display family crafted for posters, editorial mastheads, and packaging.',
  },
  {
    id: 'kovanov',
    name: 'Kovanov',
    foundry: 'Subqi Studio',
    url: 'https://subqi.com',
    classification: 'Editorial Serif',
    sampleText: 'Kovanov Foundry',
    fontKey: 'kovanov',
    defaultTracking: -0.01,
    note: 'Structured contemporary serif with crisp extreme-node geometry for branding & editorial.',
  },
  {
    id: 'alstoria',
    name: 'Alstoria',
    foundry: 'Bombastype Foundry',
    url: 'https://bombastype.com',
    classification: 'Commercial Display',
    sampleText: 'Alstoria Identity',
    fontKey: 'alstoria',
    defaultTracking: 0,
    note: 'Refined display family designed for contemporary logotypes and luxury packaging.',
  },
  {
    id: 'briswood',
    name: 'Briswood',
    foundry: 'Bombastype Foundry',
    url: 'https://bombastype.com',
    classification: 'Layered Display',
    sampleText: 'BRISWOOD STUDIO',
    fontKey: 'briswoodReg',
    defaultTracking: 0.02,
    note: 'Multi-layer chromatic display family with matching extrude, engraved, and outline cuts.',
  },
  {
    id: 'bilgosia',
    name: 'Bilgosia',
    foundry: 'Subqi Studio',
    url: 'https://subqi.com',
    classification: 'Serif & Script System',
    sampleText: 'Bilgosia Editorial',
    fontKey: 'bilgosia',
    defaultTracking: 0,
    note: 'Versatile serif, sans, and script superfamily built for high-contrast brand systems.',
  },
]

export function SpecimenWorkbench() {
  const [selected, setSelected] = useState<RealSpecimen>(REAL_SPECIMENS[0])
  const [sampleText, setSampleText] = useState<string>(REAL_SPECIMENS[0].sampleText)
  const [fontSize, setFontSize] = useState<number>(76)
  const [tracking, setTracking] = useState<number>(REAL_SPECIMENS[0].defaultTracking)
  const [textCase, setTextCase] = useState<TextCase>('none')
  const [inverted, setInverted] = useState<boolean>(false)
  const [readyKeys, setReadyKeys] = useState<Record<string, boolean>>({})

  // Load selected font in RAM on demand (and preload the rest gently after mount)
  useEffect(() => {
    let mounted = true
    const spec = FOUNDRY_FONT_SPECS[selected.fontKey]
    fetchDisplayBuffer(spec).then(() => {
      if (mounted) {
        setReadyKeys((prev) => ({ ...prev, [selected.fontKey]: true }))
      }
    })
    return () => {
      mounted = false
    }
  }, [selected.fontKey])

  const handleSelect = (release: RealSpecimen) => {
    setSelected(release)
    setSampleText(release.sampleText)
    setTracking(release.defaultTracking)
  }

  const activeFamily = FOUNDRY_FONT_SPECS[selected.fontKey].family
  const isLoaded = Boolean(readyKeys[selected.fontKey])

  return (
    <div className="border border-[var(--rule)] bg-[var(--surface)] overflow-hidden">
      {/* Release Selector Row */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 border-b border-[var(--rule)]">
        {REAL_SPECIMENS.map((release, index) => {
          const isActive = release.id === selected.id
          return (
            <button
              key={release.id}
              type="button"
              onClick={() => handleSelect(release)}
              className={`text-left px-4 py-4 transition-colors cursor-pointer border-b lg:border-b-0 border-r border-[var(--rule)] last:border-r-0 ${
                index === REAL_SPECIMENS.length - 1 ? 'col-span-2 sm:col-span-1' : ''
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
              max={120}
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

      {/* Live Editable Real-Font Proof Sheet */}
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
          aria-label={`Live specimen preview in ${selected.name}`}
          style={{
            fontFamily: `'${activeFamily}', 'Plus Jakarta Sans', sans-serif`,
            fontSize: `clamp(32px, ${fontSize * 0.65}px + 1.8vw, ${fontSize}px)`,
            letterSpacing: `${tracking}em`,
            textTransform: textCase,
            opacity: isLoaded ? 1 : 0.45,
          }}
          className="w-full bg-transparent leading-[1.12] focus:outline-none border-b border-transparent focus:border-[var(--accent)] pb-3 transition-opacity duration-200"
        />

        <div
          className={`mt-6 flex flex-wrap items-center justify-between gap-3 text-sm ${
            inverted ? 'text-[#a5a298]' : 'text-[var(--ink-secondary)]'
          }`}
        >
          <p className="max-w-2xl">{selected.note}</p>
          <span className="font-mono-tech text-xs opacity-75">
            {selected.classification} · {isLoaded ? 'Live font loaded' : 'Loading specimen...'}
          </span>
        </div>
      </div>
    </div>
  )
}
