import { useEffect, useState } from 'react'
import { createPortal } from 'react-dom'
import { ArrowUpRight, Layers, Maximize2, Pause, Play, RotateCcw, X } from 'lucide-react'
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

const LAYER_META = [
  {
    key: 'ext2',
    plate: '01',
    label: 'Extrude II',
    styleName: 'Briswood Extrude Two',
    role: 'Deep cast shadow base',
    highlightColor: '#e84414',
    family: FOUNDRY_FONT_SPECS.briswoodExt2.family,
    depth: -2,
  },
  {
    key: 'ext1',
    plate: '02',
    label: 'Extrude I',
    styleName: 'Briswood Extrude',
    role: 'Primary 3D block depth',
    highlightColor: '#ff4d00',
    family: FOUNDRY_FONT_SPECS.briswoodExt.family,
    depth: -1,
  },
  {
    key: 'contour',
    plate: '03',
    label: 'Contour',
    styleName: 'Briswood Contour',
    role: 'Isolation keyline buffer',
    highlightColor: '#0044ff',
    family: FOUNDRY_FONT_SPECS.briswoodCnt.family,
    depth: 0,
  },
  {
    key: 'base',
    plate: '04',
    label: 'Base Fill',
    styleName: 'Briswood Regular',
    role: 'Core letterform body',
    highlightColor: '#e84414',
    family: FOUNDRY_FONT_SPECS.briswoodReg.family,
    depth: 1,
  },
  {
    key: 'engraved',
    plate: '05',
    label: 'Engraved',
    styleName: 'Briswood Engraved',
    role: 'Inline woodcut texture',
    highlightColor: '#0044ff',
    family: FOUNDRY_FONT_SPECS.briswoodEng.family,
    depth: 2,
  },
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

  // Full-screen Anatomy Pop-Out Modal state
  const [modalOpen, setModalOpen] = useState(false)
  const [modalExploded, setModalExploded] = useState(false)
  const [revealedCount, setRevealedCount] = useState(0)
  const [soloLayer, setSoloLayer] = useState<LayerKey | null>(null)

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
    if (!autoCycle || modalOpen || prefersReduced) return
    const id = window.setInterval(() => {
      setExploded((e) => !e)
    }, 2800)
    return () => window.clearInterval(id)
  }, [autoCycle, modalOpen])

  const runModalSequence = () => {
    setSoloLayer(null)
    setModalExploded(false)
    setRevealedCount(0)
    window.setTimeout(() => setModalExploded(true), 140)
    LAYER_META.forEach((_, idx) => {
      window.setTimeout(() => setRevealedCount(idx + 1), 340 + idx * 160)
    })
  }

  const openModal = () => {
    setAutoCycle(false)
    setModalOpen(true)
    runModalSequence()
  }

  useEffect(() => {
    if (!modalOpen) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setModalOpen(false)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [modalOpen])

  const toggleLayer = (key: LayerKey) => {
    setVisible((prev) => ({ ...prev, [key]: !prev[key] }))
  }

  const activeLayerMeta = soloLayer ? LAYER_META.find((l) => l.key === soloLayer) : null

  return (
    <section
      id="layered"
      data-orb-tone="orange"
      className="border-b border-black/15 bg-[#e84414] text-white scroll-mt-16"
    >
      <div className="max-w-[1440px] mx-auto px-5 sm:px-8 lg:px-12 py-20 sm:py-28">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 pb-10 border-b border-white/25">
          <div>
            <span className="font-mono-tech text-xs text-white/80 block mb-3">
              CHROMATIC LAYERED SYSTEM · CLICK STAGE FOR FULL-SCREEN ANATOMY
            </span>
            <h2 className="text-4xl sm:text-5xl lg:text-6xl font-medium tracking-[-0.035em] leading-[1.02] text-white">
              Briswood{' '}
              <span className="font-serif-display italic font-normal text-[#0d0d0c]">
                Layered
              </span>{' '}
              System
            </h2>
            <p className="mt-3 text-sm sm:text-base text-white/90 max-w-xl">
              Five precision-registered plates of <strong>Briswood</strong> (Bombastype Foundry).
              Hover to preview stacking, or click the canvas to open the full-screen annotated
              layer breakdown.
            </p>
          </div>

          <a
            href="https://bombastype.com/font/briswood"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 font-mono-tech text-xs text-white bg-[#0d0d0c] hover:bg-black px-4 h-10 font-medium transition-colors w-fit"
          >
            Briswood at bombastype.com
            <ArrowUpRight className="w-3.5 h-3.5" />
          </a>
        </div>

        <div className="mt-10 border border-black/20 bg-[#140d0a] overflow-hidden shadow-[0_24px_60px_-24px_rgba(0,0,0,0.35)]">
          {/* Toolbar */}
          <div className="flex flex-wrap items-center justify-between gap-3 px-4 sm:px-6 py-3 border-b border-white/15 bg-[#0d0d0c]">
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={openModal}
                className="inline-flex items-center gap-2 px-3.5 h-10 text-xs font-mono-tech border border-[#ff5722] bg-[#ff5722] text-white font-medium hover:bg-[#ff6d3d] transition-colors cursor-pointer"
              >
                <Maximize2 className="w-3.5 h-3.5" />
                <span>Inspect Full-Screen</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  setAutoCycle(false)
                  setExploded((e) => !e)
                }}
                className="inline-flex items-center gap-2 px-3.5 h-10 text-xs font-mono-tech border border-white/25 bg-white/10 text-white hover:bg-white/20 transition-colors cursor-pointer"
              >
                <Layers className="w-3.5 h-3.5" />
                <span>{exploded ? 'Lock Stack' : 'Explode 5 Layers'}</span>
              </button>

              <button
                type="button"
                onClick={() => setAutoCycle((v) => !v)}
                className="inline-flex items-center gap-1.5 px-3 h-10 text-xs font-mono-tech border border-white/20 text-white/80 hover:border-white hover:text-white transition-colors cursor-pointer"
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
                      ? 'border-white bg-white text-[#0d0d0c] font-medium'
                      : 'border-white/20 text-white/80 hover:border-white'
                  }`}
                >
                  {p.name}
                </button>
              ))}
            </div>
          </div>

          {/* Hover-Explode Stage — Click to pop out Full-Screen Anatomy Modal */}
          <div
            role="button"
            tabIndex={0}
            onClick={openModal}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault()
                openModal()
              }
            }}
            onMouseEnter={() => {
              setAutoCycle(false)
              setExploded(true)
            }}
            onMouseLeave={() => setExploded(false)}
            style={{ backgroundColor: palette.stageBg }}
            className="group relative min-h-[300px] sm:min-h-[380px] flex items-center justify-center px-6 py-16 overflow-hidden select-none cursor-pointer transition-colors duration-300"
            aria-label="Click to open full-screen Briswood 5-layer annotated breakdown"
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
              Hover to explode · Click to open full-screen layer annotations
            </span>
            <span className="absolute top-4 right-5 font-mono-tech text-[11px] px-2.5 py-1 bg-[#0d0d0c] text-white opacity-90 group-hover:bg-[#e84414] transition-colors">
              CLICK TO INSPECT ↗
            </span>
          </div>

          {/* Layer Toggle & Custom Word Footer */}
          <div className="px-4 sm:px-6 py-4 border-t border-white/15 flex flex-wrap items-center justify-between gap-4 bg-[#0d0d0c]">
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
                        ? 'border-white/30 text-white bg-white/10'
                        : 'border-white/10 text-white/40 line-through'
                    }`}
                  >
                    <span
                      className="w-2.5 h-2.5 border border-black/30 shrink-0"
                      style={{ backgroundColor: palette[layer.key] }}
                    />
                    <span>{layer.label}</span>
                  </button>
                )
              })}
            </div>

            <label className="flex items-center gap-2 text-xs font-mono-tech text-white/70">
              <span>WORD</span>
              <input
                type="text"
                value={text}
                maxLength={14}
                onChange={(e) => setText(e.target.value.toUpperCase())}
                className="w-36 h-9 px-3 border border-white/25 bg-[#191816] text-white font-mono-tech text-xs focus:border-[#ff5722] focus:outline-none"
              />
            </label>
          </div>
        </div>
      </div>

      {/* FULL-SCREEN POP-OUT LAYER ANATOMY MODAL (Portaled to document.body above sticky header) */}
      {modalOpen &&
        createPortal(
          <div
            role="dialog"
            aria-modal="true"
            aria-label="Briswood 5-Layer Chromatic Anatomy"
            className="fixed inset-0 z-[120] bg-[#120b08] text-[#f5efe2] flex flex-col overflow-y-auto"
          >
            {/* Modal Top Bar */}
            <div className="sticky top-0 z-30 flex flex-wrap items-center justify-between gap-4 px-5 sm:px-10 py-4 border-b border-white/15 bg-[#0d0806]">
              <div className="flex items-center gap-3">
                <span className="inline-block w-2.5 h-2.5 bg-[#ff5722]" />
                <span className="font-mono-tech text-xs sm:text-sm text-white">
                  BRISWOOD · 5-PLATE CHROMATIC ANATOMY ({palette.name.toUpperCase()})
                </span>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={runModalSequence}
                  className="inline-flex items-center gap-1.5 h-10 px-3.5 border border-white/20 text-xs font-mono-tech text-white/85 hover:border-[#ff5722] hover:text-[#ff5722] transition-colors cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>Replay</span>
                </button>
                <button
                  type="button"
                  onClick={() => setModalExploded((v) => !v)}
                  className="inline-flex items-center gap-1.5 h-10 px-3.5 border border-[#ff5722] bg-[#ff5722] text-white text-xs font-mono-tech font-medium cursor-pointer"
                >
                  <Layers className="w-3.5 h-3.5" />
                  <span>{modalExploded ? 'Lock Stack' : 'Explode Plates'}</span>
                </button>
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  aria-label="Close full-screen layer inspector"
                  className="inline-flex items-center gap-1.5 h-10 px-4 border border-white/40 bg-white text-[#0d0d0c] hover:bg-[#ff5722] hover:border-[#ff5722] hover:text-white text-xs font-mono-tech font-semibold transition-colors cursor-pointer"
                >
                  <X className="w-4 h-4" />
                  <span>Close</span>
                </button>
              </div>
            </div>

          {/* Modal Main Stage */}
          <div className="flex-1 max-w-[1440px] w-full mx-auto px-5 sm:px-10 py-8 lg:py-12 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            {/* Exploded Plate Visualizer with Smooth Active-Color Morph + Registration Frame */}
            <div
              style={{ backgroundColor: palette.stageBg }}
              className="lg:col-span-7 border border-white/20 min-h-[340px] sm:min-h-[470px] relative flex items-center justify-center overflow-hidden p-6 select-none"
            >
              <div
                className="absolute inset-0 opacity-25 pointer-events-none"
                style={{
                  backgroundImage: 'radial-gradient(#57554f 1px, transparent 1px)',
                  backgroundSize: '22px 22px',
                }}
              />

              {/* Dynamic Swiss Corner Registration Frame when a layer is hovered */}
              <div
                aria-hidden="true"
                className={`absolute inset-6 pointer-events-none transition-all duration-400 ease-out ${
                  activeLayerMeta ? 'opacity-100 scale-100' : 'opacity-0 scale-95'
                }`}
              >
                <span
                  className="absolute top-0 left-0 w-5 h-5 border-t-2 border-l-2 transition-colors duration-300"
                  style={{ borderColor: activeLayerMeta?.highlightColor ?? '#e84414' }}
                />
                <span
                  className="absolute top-0 right-0 w-5 h-5 border-t-2 border-r-2 transition-colors duration-300"
                  style={{ borderColor: activeLayerMeta?.highlightColor ?? '#e84414' }}
                />
                <span
                  className="absolute bottom-0 left-0 w-5 h-5 border-b-2 border-l-2 transition-colors duration-300"
                  style={{ borderColor: activeLayerMeta?.highlightColor ?? '#e84414' }}
                />
                <span
                  className="absolute bottom-0 right-0 w-5 h-5 border-b-2 border-r-2 transition-colors duration-300"
                  style={{ borderColor: activeLayerMeta?.highlightColor ?? '#e84414' }}
                />
              </div>

              <div className="relative flex items-center justify-center w-full">
                <span
                  aria-hidden="true"
                  style={{
                    fontFamily: `'${FOUNDRY_FONT_SPECS.briswoodReg.family}', serif`,
                    fontSize: 'clamp(2.8rem, 7.5vw, 6.8rem)',
                  }}
                  className="invisible leading-none whitespace-nowrap"
                >
                  {text || 'BRISWOOD'}
                </span>

                {LAYER_META.map((layer, idx) => {
                  const isSoloed = soloLayer !== null
                  const isActive = soloLayer === layer.key
                  const stepY = modalExploded ? (2 - idx) * 44 : 0
                  const stepX = modalExploded ? (idx - 2) * 26 : 0
                  const activeLiftY = isActive ? stepY - 10 : stepY
                  const activeScale = isActive ? 1.07 : isSoloed ? 0.91 : 0.94
                  const displayColor = isActive ? layer.highlightColor : palette[layer.key]

                  return (
                    <span
                      key={layer.key}
                      style={{
                        fontFamily: `'${layer.family}', serif`,
                        fontSize: 'clamp(2.8rem, 7.5vw, 6.8rem)',
                        color: displayColor,
                        opacity: isSoloed ? (isActive ? 1 : 0.14) : 1,
                        zIndex: isActive ? 30 : idx + 1,
                        filter: isSoloed && !isActive
                          ? 'blur(1.4px)'
                          : isActive
                            ? 'drop-shadow(0 16px 26px rgba(0, 0, 0, 0.22))'
                            : 'none',
                        transform: `translate3d(${stepX}px, ${activeLiftY}px, 0) scale(${activeScale})`,
                        transitionDelay: !isSoloed && modalExploded ? `${idx * 60}ms` : '0ms',
                      }}
                      className="absolute leading-none whitespace-nowrap transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] will-change-transform pointer-events-none"
                    >
                      {text || 'BRISWOOD'}
                    </span>
                  )
                })}
              </div>

              {/* Dynamic Top-Left Active Plate Pill */}
              <div
                className={`absolute top-4 left-4 font-mono-tech text-[11px] px-2.5 py-1 text-white transition-all duration-300 ${
                  activeLayerMeta ? 'opacity-100 translate-y-0' : 'opacity-0 -translate-y-2'
                }`}
                style={{ backgroundColor: activeLayerMeta?.highlightColor ?? '#e84414' }}
              >
                {activeLayerMeta
                  ? `PLATE ${activeLayerMeta.plate} · ${activeLayerMeta.styleName.toUpperCase()}`
                  : ''}
              </div>

              <span className="absolute bottom-3 left-4 font-mono-tech text-[11px] text-[#57554f]">
                {activeLayerMeta
                  ? `${activeLayerMeta.role} · Highlighted in ${activeLayerMeta.highlightColor}`
                  : 'Hover or click any layer card on the right to spotlight & color-shift plate'}
              </span>
            </div>

            {/* Sequential Animated Layer Annotations (Front 05 -> Back 01) */}
            <div className="lg:col-span-5 space-y-3">
              <div className="font-mono-tech text-xs text-[#ff7849] mb-2">
                STACKING ORDER · FRONT (05) → BACK (01)
              </div>

              {[...LAYER_META].reverse().map((layer, revIdx) => {
                const originalIdx = LAYER_META.length - 1 - revIdx
                const isRevealed = revealedCount > originalIdx
                const isSolo = soloLayer === layer.key
                const hex = isSolo ? layer.highlightColor : palette[layer.key]

                return (
                  <button
                    key={layer.key}
                    type="button"
                    onMouseEnter={() => setSoloLayer(layer.key)}
                    onMouseLeave={() => setSoloLayer(null)}
                    onClick={() => setSoloLayer((cur) => (cur === layer.key ? null : layer.key))}
                    className={`w-full text-left p-4 border transition-all duration-400 flex items-center justify-between gap-4 cursor-pointer ${
                      isRevealed ? 'opacity-100 translate-x-0' : 'opacity-0 translate-x-6'
                    } ${
                      isSolo
                        ? 'border-[#ff5722] bg-[#26140e] translate-x-1.5'
                        : 'border-white/15 bg-[#1a100c] hover:border-white/40'
                    }`}
                  >
                    <div className="flex items-center gap-3.5">
                      <span
                        className="w-8 h-8 border border-white/25 shrink-0 flex items-center justify-center font-mono-tech text-[10px] font-bold transition-colors duration-300"
                        style={{
                          backgroundColor: hex,
                          color:
                            hex === '#FDF6E4' || hex === '#FFFFFF' || hex === '#FFFBF2'
                              ? '#111110'
                              : '#ffffff',
                        }}
                      >
                        {layer.plate}
                      </span>
                      <div>
                        <div className="text-sm font-medium text-white">{layer.styleName}</div>
                        <div className="text-xs text-[#c7b3aa] mt-0.5">{layer.role}</div>
                      </div>
                    </div>

                    <div className="text-right font-mono-tech text-[11px] shrink-0">
                      <div
                        className="transition-colors duration-300"
                        style={{ color: isSolo ? layer.highlightColor : '#ff8a65' }}
                      >
                        {hex}
                      </div>
                      <div className="text-white/45 text-[10px]">Z-INDEX {layer.plate}</div>
                    </div>
                  </button>
                )
              })}
            </div>
          </div>
        </div>,
          document.body,
        )}
    </section>
  )
}
