import { useEffect, useRef, useState } from 'react'
import { ArrowUpRight, Layers } from 'lucide-react'
import { FOUNDRY_FONT_SPECS, preloadFoundryMetrics } from '../utils/displayMetricsLoader'
import { useElementScrollProgress } from '../hooks/useScrollProgress'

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
type ViewMode = 'scroll' | 'exploded' | 'flat'

/**
 * Inline Scroll-Driven Isometric 3D "Burger" Explode for Briswood (Bombastype Foundry).
 * No pop-out modal: as the visitor scrolls into the section, the 5 registered plates
 * smoothly tilt into 3D isometric perspective and lift vertically along Z-depth with
 * side callout annotations and smooth color-shift spotlight on hover.
 */
export function LayeredBriswoodSection() {
  const sectionRef = useRef<HTMLElement | null>(null)
  const scrollProgress = useElementScrollProgress(sectionRef, 0)

  const [text, setText] = useState('BRISWOOD')
  const [viewMode, setViewMode] = useState<ViewMode>('scroll')
  const [hoverStage, setHoverStage] = useState(false)
  const [palette, setPalette] = useState<PalettePreset>(PALETTES[0])
  const [soloLayer, setSoloLayer] = useState<LayerKey | null>(null)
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

  // Compute explosion factor 0..1: peaks cleanly in the middle of the section on scroll, or forced via hover/mode
  const scrollCurve = Math.max(0, Math.min(1, (scrollProgress - 0.14) / 0.42))
  const explodeFactor =
    viewMode === 'flat'
      ? 0
      : viewMode === 'exploded' || hoverStage || soloLayer !== null
        ? 1
        : scrollCurve

  const rotX = explodeFactor * 44
  const rotZ = explodeFactor * -14
  const activeLayerMeta = soloLayer ? LAYER_META.find((l) => l.key === soloLayer) : null

  const toggleLayer = (key: LayerKey) => {
    setVisible((prev) => ({ ...prev, [key]: !prev[key] }))
  }

  return (
    <section
      ref={sectionRef}
      id="layered"
      className="border-b border-black/15 bg-[#e84414] text-white scroll-mt-16 relative overflow-hidden"
    >
      <div className="max-w-[1440px] mx-auto px-5 sm:px-8 lg:px-12 py-20 sm:py-28">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 pb-10 border-b border-white/25">
          <div>
            <span className="font-mono-tech text-xs text-white/80 block mb-3">
              SCROLL-DRIVEN ISOMETRIC 3D STACK · 5 REGISTERED PLATES
            </span>
            <h2 className="text-4xl sm:text-5xl lg:text-6xl font-medium tracking-[-0.035em] leading-[1.02] text-white">
              Briswood{' '}
              <span className="font-serif-display italic font-normal text-[#0d0d0c]">
                Layered
              </span>{' '}
              System
            </h2>
            <p className="mt-3 text-sm sm:text-base text-white/90 max-w-xl">
              Scroll through this section to watch five precision-registered cuts of{' '}
              <strong>Briswood</strong> separate in 3D isometric perspective — hover any plate on
              the right to spotlight and inspect it live.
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

        {/* Main Inline Isometric Container */}
        <div className="mt-10 border border-black/20 bg-[#0d0d0c] overflow-hidden shadow-[0_24px_60px_-24px_rgba(0,0,0,0.35)]">
          {/* Toolbar */}
          <div className="flex flex-wrap items-center justify-between gap-3 px-4 sm:px-6 py-3 border-b border-white/15 bg-[#0d0d0c]">
            <div className="flex flex-wrap items-center gap-1.5">
              {(
                [
                  ['scroll', 'Scroll-Driven'],
                  ['exploded', 'Explode 3D'],
                  ['flat', 'Lock Flat'],
                ] as Array<[ViewMode, string]>
              ).map(([mode, label]) => (
                <button
                  key={mode}
                  type="button"
                  onClick={() => setViewMode(mode)}
                  className={`inline-flex items-center gap-1.5 px-3 h-9 text-xs font-mono-tech border transition-colors cursor-pointer ${
                    viewMode === mode
                      ? 'border-[#ff5722] bg-[#ff5722] text-white font-medium'
                      : 'border-white/20 text-white/80 hover:border-white hover:text-white'
                  }`}
                >
                  {mode === 'exploded' && <Layers className="w-3.5 h-3.5" />}
                  <span>{label}</span>
                </button>
              ))}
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

          {/* 12-Col Inline Split: Left = Isometric 3D Exploded Stage, Right = Interactive Plate Annotations */}
          <div className="grid grid-cols-1 lg:grid-cols-12">
            {/* Left: 3D Isometric Burger-Explode Stage */}
            <div
              onMouseEnter={() => setHoverStage(true)}
              onMouseLeave={() => setHoverStage(false)}
              style={{
                backgroundColor: palette.stageBg,
                perspective: '1100px',
              }}
              className="lg:col-span-7 relative min-h-[340px] sm:min-h-[450px] flex items-center justify-center px-6 py-16 overflow-hidden select-none transition-colors duration-300"
            >
              <div
                className="absolute inset-0 opacity-25 pointer-events-none"
                style={{
                  backgroundImage: 'radial-gradient(#57554f 1px, transparent 1px)',
                  backgroundSize: '22px 22px',
                }}
              />

              {/* Dynamic Corner Registration Frame on Plate Spotlight */}
              <div
                aria-hidden="true"
                className={`absolute inset-5 pointer-events-none transition-all duration-300 ${
                  activeLayerMeta ? 'opacity-100 scale-100' : 'opacity-0 scale-95'
                }`}
              >
                <span
                  className="absolute top-0 left-0 w-5 h-5 border-t-2 border-l-2"
                  style={{ borderColor: activeLayerMeta?.highlightColor ?? '#e84414' }}
                />
                <span
                  className="absolute top-0 right-0 w-5 h-5 border-t-2 border-r-2"
                  style={{ borderColor: activeLayerMeta?.highlightColor ?? '#e84414' }}
                />
                <span
                  className="absolute bottom-0 left-0 w-5 h-5 border-b-2 border-l-2"
                  style={{ borderColor: activeLayerMeta?.highlightColor ?? '#e84414' }}
                />
                <span
                  className="absolute bottom-0 right-0 w-5 h-5 border-b-2 border-r-2"
                  style={{ borderColor: activeLayerMeta?.highlightColor ?? '#e84414' }}
                />
              </div>

              {/* 3D Isometric Plane */}
              <div
                className="relative flex items-center justify-center w-full transition-transform duration-300 ease-out"
                style={{
                  transformStyle: 'preserve-3d',
                  transform: `rotateX(${rotX.toFixed(1)}deg) rotateZ(${rotZ.toFixed(1)}deg)`,
                }}
              >
                <span
                  aria-hidden="true"
                  style={{
                    fontFamily: `'${FOUNDRY_FONT_SPECS.briswoodReg.family}', serif`,
                    fontSize: 'clamp(2.9rem, 7.6vw, 6.8rem)',
                  }}
                  className="invisible leading-none whitespace-nowrap tracking-[0.02em]"
                >
                  {text || 'BRISWOOD'}
                </span>

                {LAYER_META.map((layer, idx) => {
                  const isOn = visible[layer.key]
                  const isSoloed = soloLayer !== null
                  const isActive = soloLayer === layer.key

                  // Vertical Z-lift ("exploded burger" stacking) driven by scroll/hover
                  const liftY = -layer.depth * explodeFactor * 26 + (isActive ? -12 : 0)
                  const shiftX = isActive ? 16 : 0
                  const liftZ = layer.depth * explodeFactor * 36 + (isActive ? 22 : 0)
                  const displayColor = isActive ? layer.highlightColor : palette[layer.key]
                  const opacity = !ready ? 0.25 : !isOn ? 0 : isSoloed ? (isActive ? 1 : 0.15) : 1

                  return (
                    <span
                      key={layer.key}
                      aria-hidden={layer.key !== 'base'}
                      style={{
                        fontFamily: `'${layer.family}', serif`,
                        fontSize: 'clamp(2.9rem, 7.6vw, 6.8rem)',
                        color: displayColor,
                        opacity,
                        zIndex: isActive ? 30 : idx + 1,
                        filter:
                          isSoloed && !isActive
                            ? 'blur(1.3px)'
                            : isActive
                              ? 'drop-shadow(0 18px 24px rgba(0,0,0,0.22))'
                              : explodeFactor > 0.25
                                ? 'drop-shadow(0 8px 10px rgba(0,0,0,0.08))'
                                : 'none',
                        transform: `translate3d(${shiftX}px, ${liftY.toFixed(1)}px, ${liftZ.toFixed(1)}px) scale(${isActive ? 1.06 : 1})`,
                      }}
                      className="absolute leading-none whitespace-nowrap tracking-[0.02em] transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] will-change-transform pointer-events-none"
                    >
                      {text || 'BRISWOOD'}
                    </span>
                  )
                })}
              </div>

              {/* Active Plate Status Pill */}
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

              <span className="absolute bottom-3.5 left-5 font-mono-tech text-[11px] text-[#57554f]">
                {explodeFactor > 0.35
                  ? `ISOMETRIC EXPLODE · ${Math.round(explodeFactor * 100)}% SEPARATION`
                  : 'Scroll down or hover to explode 5 plates in 3D'}
              </span>
            </div>

            {/* Right: Inline Sequential Plate Annotations (Front 05 -> Back 01) */}
            <div className="lg:col-span-5 bg-[#120d0b] p-5 sm:p-6 border-t lg:border-t-0 lg:border-l border-white/15 flex flex-col justify-between gap-4">
              <div>
                <div className="flex items-center justify-between font-mono-tech text-[11px] text-[#ff8a65] mb-3">
                  <span>STACKING ANATOMY · FRONT (05) → BACK (01)</span>
                  <span className="text-white/45">HOVER TO SPOTLIGHT</span>
                </div>

                <div className="space-y-2.5">
                  {[...LAYER_META].reverse().map((layer, revIdx) => {
                    const isSolo = soloLayer === layer.key
                    const isOn = visible[layer.key]
                    const hex = isSolo ? layer.highlightColor : palette[layer.key]
                    const revealThreshold = revIdx * 0.14
                    const cardLit = explodeFactor >= revealThreshold || viewMode !== 'scroll'

                    return (
                      <div
                        key={layer.key}
                        onMouseEnter={() => setSoloLayer(layer.key)}
                        onMouseLeave={() => setSoloLayer(null)}
                        className={`p-3.5 border transition-all duration-400 flex items-center justify-between gap-3 ${
                          cardLit ? 'opacity-100 translate-x-0' : 'opacity-45 translate-x-2'
                        } ${
                          isSolo
                            ? 'border-[#ff5722] bg-[#26140e] translate-x-1'
                            : 'border-white/12 bg-[#19120f] hover:border-white/35'
                        }`}
                      >
                        <button
                          type="button"
                          onClick={() => toggleLayer(layer.key)}
                          aria-pressed={isOn}
                          className="flex items-center gap-3 text-left cursor-pointer flex-1 min-w-0"
                        >
                          <span
                            className={`w-7 h-7 border border-white/25 shrink-0 flex items-center justify-center font-mono-tech text-[10px] font-bold transition-colors duration-300 ${
                              !isOn ? 'opacity-30' : ''
                            }`}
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
                          <div className="min-w-0">
                            <div
                              className={`text-sm font-medium truncate ${
                                isOn ? 'text-white' : 'text-white/40 line-through'
                              }`}
                            >
                              {layer.styleName}
                            </div>
                            <div className="text-xs text-[#bfa99f] truncate">{layer.role}</div>
                          </div>
                        </button>

                        <div className="text-right font-mono-tech text-[11px] shrink-0">
                          <div
                            className="transition-colors duration-300"
                            style={{ color: isSolo ? layer.highlightColor : '#ff8a65' }}
                          >
                            {hex}
                          </div>
                          <div className="text-white/40 text-[10px]">{isOn ? 'ON' : 'OFF'}</div>
                        </div>
                      </div>
                    )
                  })}
                </div>
              </div>

              {/* Custom Word Input */}
              <div className="pt-4 border-t border-white/15 flex items-center justify-between gap-3">
                <span className="font-mono-tech text-[11px] text-white/55">
                  Click plate to toggle visibility
                </span>
                <label className="flex items-center gap-2 text-xs font-mono-tech text-white/75">
                  <span>WORD</span>
                  <input
                    type="text"
                    value={text}
                    maxLength={14}
                    onChange={(e) => setText(e.target.value.toUpperCase())}
                    className="w-32 h-9 px-3 border border-white/25 bg-[#1c1512] text-white font-mono-tech text-xs focus:border-[#ff5722] focus:outline-none"
                  />
                </label>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
