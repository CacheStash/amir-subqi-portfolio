import { useEffect, useRef, useState } from 'react'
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
  { key: 'ext2', label: 'Extrude II', family: FOUNDRY_FONT_SPECS.briswoodExt2.family, depth: -2 },
  { key: 'ext1', label: 'Extrude I', family: FOUNDRY_FONT_SPECS.briswoodExt.family, depth: -1 },
  { key: 'contour', label: 'Contour', family: FOUNDRY_FONT_SPECS.briswoodCnt.family, depth: 0 },
  { key: 'base', label: 'Base Fill', family: FOUNDRY_FONT_SPECS.briswoodReg.family, depth: 1 },
  { key: 'engraved', label: 'Engraved', family: FOUNDRY_FONT_SPECS.briswoodEng.family, depth: 2 },
] as const

type LayerKey = (typeof LAYER_META)[number]['key']

/**
 * Full-Bleed Deep Botanical Forest (#0f291c) Section for Briswood Chromatic Stacking.
 * Features interactive Click & Drag 3D spring-physics parallax so visitors can physically
 * pull, tilt, and release the 5 chromatic plates like a tactile print artifact.
 */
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
  const [isDragging, setIsDragging] = useState(false)

  // Damped spring physics state for 3D drag/tilt
  const stageRef = useRef<HTMLDivElement | null>(null)
  const targetRef = useRef({ x: 0, y: 0, spread: 0 })
  const currentRef = useRef({ x: 0, y: 0, vx: 0, vy: 0, spread: 0, vSpread: 0 })
  const dragStartRef = useRef<{ x: number; y: number; moved: boolean } | null>(null)
  const [phys, setPhys] = useState({ x: 0, y: 0, spread: 0 })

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

  // Sync exploded state to spring target
  useEffect(() => {
    if (!isDragging) {
      targetRef.current.spread = exploded ? 1 : 0
    }
  }, [exploded, isDragging])

  // Gentle auto-cycle when user isn't interacting
  useEffect(() => {
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (!autoCycle || isDragging || prefersReduced) return
    const id = window.setInterval(() => {
      setExploded((e) => !e)
    }, 3000)
    return () => window.clearInterval(id)
  }, [autoCycle, isDragging])

  // 60fps spring-physics loop (stiffness + damping for tactile snap-back feel)
  useEffect(() => {
    let rafId = 0
    const stiffness = 0.14
    const damping = 0.76

    const step = () => {
      const c = currentRef.current
      const t = targetRef.current

      c.vx = (c.vx + (t.x - c.x) * stiffness) * damping
      c.vy = (c.vy + (t.y - c.y) * stiffness) * damping
      c.vSpread = (c.vSpread + (t.spread - c.spread) * stiffness) * damping

      c.x += c.vx
      c.y += c.vy
      c.spread += c.vSpread

      if (
        Math.abs(c.vx) > 0.001 ||
        Math.abs(c.vy) > 0.001 ||
        Math.abs(c.vSpread) > 0.001 ||
        Math.abs(t.x - c.x) > 0.001 ||
        Math.abs(t.y - c.y) > 0.001 ||
        Math.abs(t.spread - c.spread) > 0.001
      ) {
        setPhys({ x: c.x, y: c.y, spread: c.spread })
      }
      rafId = requestAnimationFrame(step)
    }

    rafId = requestAnimationFrame(step)
    return () => cancelAnimationFrame(rafId)
  }, [])

  const onPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    e.currentTarget.setPointerCapture(e.pointerId)
    setAutoCycle(false)
    setIsDragging(true)
    dragStartRef.current = { x: e.clientX, y: e.clientY, moved: false }
    targetRef.current.spread = 1.35
  }

  const onPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!stageRef.current) return
    const rect = stageRef.current.getBoundingClientRect()
    const nx = ((e.clientX - rect.left) / rect.width - 0.5) * 2 // -1..1
    const ny = ((e.clientY - rect.top) / rect.height - 0.5) * 2 // -1..1

    if (isDragging && dragStartRef.current) {
      const dist = Math.hypot(e.clientX - dragStartRef.current.x, e.clientY - dragStartRef.current.y)
      if (dist > 6) dragStartRef.current.moved = true
      targetRef.current.x = Math.max(-1.4, Math.min(1.4, nx * 1.4))
      targetRef.current.y = Math.max(-1.4, Math.min(1.4, ny * 1.4))
      targetRef.current.spread = Math.min(1.7, 1.05 + Math.hypot(nx, ny) * 0.55)
    } else {
      // Subtle hover parallax tilt
      targetRef.current.x = nx * 0.35
      targetRef.current.y = ny * 0.35
    }
  }

  const onPointerUp = () => {
    if (dragStartRef.current && !dragStartRef.current.moved) {
      // Quick click toggles exploded state with spring bounce
      setExploded((e) => !e)
    }
    setIsDragging(false)
    dragStartRef.current = null
    targetRef.current.x = 0
    targetRef.current.y = 0
    targetRef.current.spread = exploded ? 1 : 0
  }

  const onPointerLeave = () => {
    if (!isDragging) {
      targetRef.current.x = 0
      targetRef.current.y = 0
    }
  }

  const toggleLayer = (key: LayerKey) => {
    setVisible((prev) => ({ ...prev, [key]: !prev[key] }))
  }

  return (
    <section
      id="layered"
      className="border-b border-[#1d3f2c] bg-[#0f291c] text-[#f5efe2] scroll-mt-16"
    >
      <div className="max-w-[1440px] mx-auto px-5 sm:px-8 lg:px-12 py-20 sm:py-28">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 pb-10 border-b border-white/15">
          <div>
            <span className="font-mono-tech text-xs text-[#a3d485] block mb-3">
              INTERACTIVE 3D CHROMATIC STACK · CLICK &amp; DRAG PHYSICS
            </span>
            <h2 className="text-4xl sm:text-5xl lg:text-6xl font-medium tracking-[-0.035em] leading-[1.02] text-[#f5efe2]">
              Briswood{' '}
              <span className="font-serif-display italic font-normal text-[#b7e499]">
                Layered
              </span>{' '}
              System
            </h2>
            <p className="mt-3 text-sm sm:text-base text-[#c4d4c9] max-w-xl">
              Five precision-registered plates of <strong>Briswood</strong> (Bombastype Foundry).
              Click and drag anywhere on the canvas to pull the 5 layers apart in 3D space, then
              release to snap them back.
            </p>
          </div>

          <a
            href="https://bombastype.com"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 font-mono-tech text-xs text-[#0f291c] bg-[#b7e499] hover:bg-[#cdf0b6] px-4 h-10 font-medium transition-colors w-fit"
          >
            Briswood at bombastype.com
            <ArrowUpRight className="w-3.5 h-3.5" />
          </a>
        </div>

        <div className="mt-10 border border-white/15 bg-[#153525] overflow-hidden">
          {/* Toolbar */}
          <div className="flex flex-wrap items-center justify-between gap-3 px-4 sm:px-6 py-3 border-b border-white/15 bg-[#0c2116]/60">
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  setAutoCycle(false)
                  setExploded((e) => !e)
                }}
                className={`inline-flex items-center gap-2 px-3.5 h-10 text-xs font-mono-tech border transition-colors cursor-pointer ${
                  exploded
                    ? 'border-[#b7e499] bg-[#b7e499] text-[#0f291c] font-medium'
                    : 'border-white/25 bg-white/10 text-white hover:bg-white/20'
                }`}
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
                      ? 'border-[#b7e499] bg-[#b7e499] text-[#0f291c] font-medium'
                      : 'border-white/20 text-white/80 hover:border-white'
                  }`}
                >
                  {p.name}
                </button>
              ))}
            </div>
          </div>

          {/* Interactive Click & Drag 3D Physics Stage */}
          <div
            ref={stageRef}
            onPointerDown={onPointerDown}
            onPointerMove={onPointerMove}
            onPointerUp={onPointerUp}
            onPointerCancel={onPointerUp}
            onPointerLeave={onPointerLeave}
            style={{
              backgroundColor: palette.stageBg,
              perspective: '900px',
            }}
            className={`relative min-h-[320px] sm:min-h-[410px] flex items-center justify-center px-6 py-16 overflow-hidden select-none touch-none transition-colors duration-300 ${
              isDragging ? 'cursor-grabbing' : 'cursor-grab'
            }`}
          >
            <div
              className="absolute inset-0 opacity-25 pointer-events-none"
              style={{
                backgroundImage: 'radial-gradient(#57554f 1px, transparent 1px)',
                backgroundSize: '24px 24px',
              }}
            />

            <div
              className="relative flex items-center justify-center w-full"
              style={{
                transformStyle: 'preserve-3d',
                transform: `rotateX(${-phys.y * 16}deg) rotateY(${phys.x * 20}deg)`,
              }}
            >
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
                const dx = layer.depth * (phys.spread * 24 + phys.x * 26)
                const dy = -layer.depth * (phys.spread * 16 - phys.y * 22)
                const dz = layer.depth * phys.spread * 28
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
                      transform: `translate3d(${dx.toFixed(1)}px, ${dy.toFixed(1)}px, ${dz.toFixed(1)}px)`,
                    }}
                    className="absolute leading-none whitespace-nowrap tracking-[0.02em] will-change-transform pointer-events-none"
                  >
                    {text || 'BRISWOOD'}
                  </span>
                )
              })}
            </div>

            <span className="absolute bottom-4 left-5 font-mono-tech text-[11px] text-[#57554f]">
              {isDragging
                ? 'PULLING 5 PLATES IN 3D · RELEASE TO SNAP BACK'
                : 'Click or drag canvas to orbit & pull 5 layers in 3D'}
            </span>
          </div>

          {/* Layer Toggle & Custom Word Footer */}
          <div className="px-4 sm:px-6 py-4 border-t border-white/15 flex flex-wrap items-center justify-between gap-4 bg-[#0c2116]/75">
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
                className="w-36 h-9 px-3 border border-white/25 bg-[#0f291c] text-white font-mono-tech text-xs focus:border-[#b7e499] focus:outline-none"
              />
            </label>
          </div>
        </div>
      </div>
    </section>
  )
}
