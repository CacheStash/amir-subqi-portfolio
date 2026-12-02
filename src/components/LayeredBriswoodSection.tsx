import { useEffect, useState } from 'react'
import { ArrowUpRight, Layers, Play, Pause } from 'lucide-react'
import { FOUNDRY_FONT_SPECS, preloadFoundryMetrics } from '../utils/displayMetricsLoader'

interface PalettePreset {
  id: string
  name: string
  stageBg: string
  ext2: string
  ext1: string
  contour: string
  base: string
  engraved: string
}

/**
 * Chromatic layer presets modeled directly after Bombastype's Briswood Home preset:
 * Back -> Front: Extrude II -> Extrude I -> Contour -> Base Fill (Regular) -> Engraved
 */
const PALETTES: PalettePreset[] = [
  {
    id: 'botanical-bombastype',
    name: 'Bombastype Classic',
    stageBg: '#efe9dc',
    ext2: '#89B86B',
    ext1: '#3E7A28',
    contour: '#FDF6E4',
    base: '#0B3411',
    engraved: '#5C9638',
  },
  {
    id: 'cobalt-press',
    name: 'Cobalt Press',
    stageBg: '#eae8e1',
    ext2: '#93B4FF',
    ext1: '#0044FF',
    contour: '#FFFFFF',
    base: '#0D1B44',
    engraved: '#4D88FF',
  },
  {
    id: 'vermilion-ink',
    name: 'Vermilion Ink',
    stageBg: '#f2ece2',
    ext2: '#E7A28C',
    ext1: '#C8371D',
    contour: '#FFFBF2',
    base: '#1B1715',
    engraved: '#D95338',
  },
]

// Exact back-to-front registration order matching Bombastype Home.tsx
const LAYER_META = [
  { key: 'ext2', label: 'Extrude II', family: FOUNDRY_FONT_SPECS.briswoodExt2.family, depth: -2 },
  { key: 'ext1', label: 'Extrude I', family: FOUNDRY_FONT_SPECS.briswoodExt.family, depth: -1 },
  { key: 'contour', label: 'Contour', family: FOUNDRY_FONT_SPECS.briswoodCnt.family, depth: 0 },
  { key: 'base', label: 'Base Fill', family: FOUNDRY_FONT_SPECS.briswoodReg.family, depth: 1 },
  { key: 'engraved', label: 'Engraved', family: FOUNDRY_FONT_SPECS.briswoodEng.family, depth: 2 },
] as const

type LayerKey = (typeof LAYER_META)[number]['key']

export function LayeredBriswoodSection() {
  const [text, setText] = useState('BRISWOOD')
  const [exploded, setExploded] = useState(false)
  const [autoCycle, setAutoCycle] = useState(true)
  const [palette, setPalette] = useState<PalettePreset>(PALETTES[0])
  const [visible, setVisible] = useState<Record<LayerKey, boolean>>({
    ext2: true,
    ext1: true,
    contour: true,
    base: true,
    engraved: true,
  })
  const [ready, setReady] = useState(false)

  useEffect(() => {
    let mounted = true
    preloadFoundryMetrics([
      'briswoodExt2',
      'briswoodExt',
      'briswoodCnt',
      'briswoodReg',
      'briswoodEng',
    ]).then(() => {
      if (mounted) setReady(true)
    })
    return () => {
      mounted = false
    }
  }, [])

  useEffect(() => {
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (!autoCycle || prefersReduced) return
    const id = window.setInterval(() => {
      setExploded((e) => !e)
    }, 2800)
    return () => window.clearInterval(id)
  }, [autoCycle])

  const toggleLayer = (key: LayerKey) => {
    setVisible((prev) => ({ ...prev, [key]: !prev[key] }))
  }

  return (
    <section id="layered" className="border-b border-[var(--rule)] bg-[var(--canvas)] scroll-mt-16">
      <div className="max-w-[1440px] mx-auto px-5 sm:px-8 lg:px-12 py-16 sm:py-24">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 pb-10 border-b border-[var(--rule)]">
          <div>
            <h2 className="text-4xl sm:text-5xl lg:text-6xl font-medium tracking-[-0.035em] leading-[1.02] text-[var(--ink)]">
              Chromatic{' '}
              <span className="font-serif-display italic font-normal text-[var(--accent)]">
                Layered
              </span>{' '}
              Stacking
            </h2>
            <p className="mt-3 text-sm sm:text-base text-[var(--ink-secondary)] max-w-xl">
              Five precision-registered plates of <strong>Briswood</strong> (Bombastype Foundry) —
              Extrude II, Extrude I, Contour, Base Fill, and Engraved — locking together with
              OpenType alternates active.
            </p>
          </div>

          <a
            href="https://bombastype.com"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 font-mono-tech text-xs text-[var(--accent)] border border-[var(--rule)] bg-[var(--surface)] px-4 h-10 hover:border-[var(--accent)] transition-colors w-fit"
          >
            Briswood at bombastype.com
            <ArrowUpRight className="w-3.5 h-3.5" />
          </a>
        </div>

        <div className="mt-10 border border-[var(--rule)] bg-[var(--surface)] overflow-hidden">
          {/* Toolbar */}
          <div className="flex flex-wrap items-center justify-between gap-3 px-4 sm:px-6 py-3 border-b border-[var(--rule)] bg-[var(--surface-subtle)]/40">
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  setAutoCycle(false)
                  setExploded((e) => !e)
                }}
                className={`inline-flex items-center gap-2 px-3.5 h-10 text-xs font-mono-tech border transition-colors cursor-pointer ${
                  exploded
                    ? 'border-[var(--accent)] bg-[var(--accent)] text-[var(--on-accent)]'
                    : 'border-[var(--ink)] bg-[var(--ink)] text-[var(--canvas)]'
                }`}
              >
                <Layers className="w-3.5 h-3.5" />
                <span>{exploded ? 'Lock Stack' : 'Explode 5 Layers'}</span>
              </button>

              <button
                type="button"
                onClick={() => setAutoCycle((v) => !v)}
                className="inline-flex items-center gap-1.5 px-3 h-10 text-xs font-mono-tech border border-[var(--rule)] text-[var(--ink-secondary)] hover:border-[var(--ink)] hover:text-[var(--ink)] transition-colors cursor-pointer"
              >
                {autoCycle ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
                <span>{autoCycle ? 'Auto: On' : 'Auto: Off'}</span>
              </button>
            </div>

            <div className="flex flex-wrap items-center gap-1.5">
              {PALETTES.map((p) => (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => setPalette(p)}
                  className={`px-3 h-9 text-xs font-mono-tech border transition-colors cursor-pointer ${
                    palette.id === p.id
                      ? 'border-[var(--ink)] bg-[var(--ink)] text-[var(--canvas)]'
                      : 'border-[var(--rule)] text-[var(--ink-secondary)] hover:border-[var(--ink)]'
                  }`}
                >
                  {p.name}
                </button>
              ))}
            </div>
          </div>

          {/* High-Contrast Archival Stage */}
          <div
            onMouseEnter={() => {
              setAutoCycle(false)
              setExploded(true)
            }}
            onMouseLeave={() => setExploded(false)}
            style={{ backgroundColor: palette.stageBg }}
            className="relative min-h-[300px] sm:min-h-[380px] flex items-center justify-center px-6 py-16 overflow-hidden select-none transition-colors duration-300"
          >
            <div
              className="absolute inset-0 opacity-25 pointer-events-none"
              style={{
                backgroundImage: 'radial-gradient(#57554f 1px, transparent 1px)',
                backgroundSize: '24px 24px',
              }}
            />

            <div className="relative flex items-center justify-center w-full">
              <span
                aria-hidden="true"
                style={{
                  fontFamily: `'${FOUNDRY_FONT_SPECS.briswoodReg.family}', serif`,
                  fontFeatureSettings: '"salt" 1, "aalt" 1, "dlig" 1',
                  fontSize: 'clamp(3.2rem, 10.5vw, 8.8rem)',
                }}
                className="invisible leading-none whitespace-nowrap tracking-[0.02em]"
              >
                {text || 'BRISWOOD'}
              </span>

              {LAYER_META.map((layer) => {
                const isOn = visible[layer.key]
                const dx = exploded ? layer.depth * 24 : 0
                const dy = exploded ? -layer.depth * 18 : 0
                const scale = exploded ? 0.96 : 1
                const color = palette[layer.key]

                return (
                  <span
                    key={layer.key}
                    aria-hidden={layer.key !== 'base'}
                    style={{
                      fontFamily: `'${layer.family}', serif`,
                      fontFeatureSettings: '"salt" 1, "aalt" 1, "dlig" 1',
                      fontSize: 'clamp(3.2rem, 10.5vw, 8.8rem)',
                      color,
                      opacity: ready ? (isOn ? 1 : 0) : 0.25,
                      transform: `translate3d(${dx}px, ${dy}px, 0) scale(${scale})`,
                    }}
                    className="absolute leading-none whitespace-nowrap tracking-[0.02em] transition-all duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] will-change-transform pointer-events-none"
                  >
                    {text || 'BRISWOOD'}
                  </span>
                )
              })}
            </div>

            <span className="absolute bottom-4 left-5 font-mono-tech text-[11px] text-[#57554f]">
              Hover canvas to explode layers · {exploded ? 'EXPLODED (5 PLATES)' : 'REGISTERED LOCKUP'}
            </span>
          </div>

          {/* Layer Toggle & Custom Word Footer */}
          <div className="px-4 sm:px-6 py-4 border-t border-[var(--rule)] flex flex-wrap items-center justify-between gap-4 bg-[var(--surface)]">
            <div className="flex flex-wrap items-center gap-2">
              {LAYER_META.map((layer) => {
                const on = visible[layer.key]
                return (
                  <button
                    key={layer.key}
                    type="button"
                    onClick={() => toggleLayer(layer.key)}
                    aria-pressed={on}
                    className={`inline-flex items-center gap-2 px-3 h-9 text-xs font-mono-tech border transition-colors cursor-pointer ${
                      on
                        ? 'border-[var(--ink)] text-[var(--ink)] bg-[var(--surface-subtle)]/50'
                        : 'border-[var(--rule)] text-[var(--ink-muted)] line-through opacity-60'
                    }`}
                  >
                    <span
                      className="w-2.5 h-2.5 border border-black/25 shrink-0"
                      style={{ backgroundColor: palette[layer.key] }}
                    />
                    <span>{layer.label}</span>
                  </button>
                )
              })}
            </div>

            <label className="flex items-center gap-2 text-xs font-mono-tech text-[var(--ink-muted)]">
              <span>WORD</span>
              <input
                type="text"
                value={text}
                maxLength={14}
                onChange={(e) => setText(e.target.value.toUpperCase())}
                className="w-36 h-9 px-3 border border-[var(--rule)] bg-[var(--canvas)] text-[var(--ink)] font-mono-tech text-xs focus:border-[var(--accent)] focus:outline-none"
              />
            </label>
          </div>
        </div>
      </div>
    </section>
  )
}
