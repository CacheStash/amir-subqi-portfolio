import { useEffect, useState } from 'react'
import { ArrowUpRight, Layers, Play, Pause } from 'lucide-react'
import { FOUNDRY_FONT_SPECS, preloadFoundryMetrics } from '../utils/displayMetricsLoader'

interface PalettePreset {
  id: string
  name: string
  ext2: string
  ext1: string
  base: string
  engraved: string
  outline: string
}

const PALETTES: PalettePreset[] = [
  {
    id: 'cobalt-press',
    name: 'Cobalt Press',
    ext2: '#0b1c48',
    ext1: '#0044ff',
    base: '#faf9f5',
    engraved: '#0044ff',
    outline: '#111110',
  },
  {
    id: 'vermilion',
    name: 'Vermilion Ink',
    ext2: '#1a1918',
    ext1: '#d9381e',
    base: '#f4efe6',
    engraved: '#1a1918',
    outline: '#111110',
  },
  {
    id: 'foundry-gold',
    name: 'Foundry Brass',
    ext2: '#141413',
    ext1: '#c68b2c',
    base: '#f6f2e9',
    engraved: '#7a4f10',
    outline: '#141413',
  },
]

const LAYER_META = [
  { key: 'ext2', label: 'Extrude II', family: FOUNDRY_FONT_SPECS.briswoodExt2.family, depth: -2 },
  { key: 'ext1', label: 'Extrude I', family: FOUNDRY_FONT_SPECS.briswoodExt.family, depth: -1 },
  { key: 'base', label: 'Base Fill', family: FOUNDRY_FONT_SPECS.briswoodReg.family, depth: 0 },
  { key: 'engraved', label: 'Engraved', family: FOUNDRY_FONT_SPECS.briswoodEng.family, depth: 1 },
  { key: 'outline', label: 'Outline', family: FOUNDRY_FONT_SPECS.briswoodOut.family, depth: 2 },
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
    base: true,
    engraved: true,
    outline: true,
  })
  const [ready, setReady] = useState(false)

  useEffect(() => {
    let mounted = true
    preloadFoundryMetrics([
      'briswoodReg',
      'briswoodExt',
      'briswoodExt2',
      'briswoodEng',
      'briswoodOut',
    ]).then(() => {
      if (mounted) setReady(true)
    })
    return () => {
      mounted = false
    }
  }, [])

  // Gentle auto-cycle between exploded isometric stack and locked chromatic lockup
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
              Five precision-registered cuts of <strong>Briswood</strong> (Bombastype Foundry)
              engineered to align on identical horizontal metrics — explode the stack to inspect
              each chromatic plate.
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

        {/* Interactive Stage */}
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

            {/* Palette Presets */}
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

          {/* 3D Isometric Stacking Display Canvas */}
          <div
            onMouseEnter={() => {
              setAutoCycle(false)
              setExploded(true)
            }}
            onMouseLeave={() => setExploded(false)}
            className="relative min-h-[290px] sm:min-h-[370px] flex items-center justify-center px-6 py-16 overflow-hidden select-none bg-[#ece9e0] dark:bg-[#111110]"
          >
            {/* Architectural crosshair background */}
            <div
              className="absolute inset-0 opacity-35 pointer-events-none"
              style={{
                backgroundImage: 'radial-gradient(var(--ink-muted) 1px, transparent 1px)',
                backgroundSize: '24px 24px',
              }}
            />

            <div className="relative flex items-center justify-center w-full">
              {/* Invisible sizer to hold exact text footprint */}
              <span
                aria-hidden="true"
                style={{
                  fontFamily: `'${FOUNDRY_FONT_SPECS.briswoodReg.family}', sans-serif`,
                  fontSize: 'clamp(3.2rem, 10.5vw, 8.5rem)',
                }}
                className="invisible leading-none whitespace-nowrap tracking-[0.02em]"
              >
                {text || 'BRISWOOD'}
              </span>

              {/* 5 Stacked Real Briswood Font Layers */}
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
                      fontFamily: `'${layer.family}', sans-serif`,
                      fontSize: 'clamp(3.2rem, 10.5vw, 8.5rem)',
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

            <span className="absolute bottom-4 left-5 font-mono-tech text-[11px] text-[var(--ink-muted)]">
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
