import { useRef, useState } from 'react'
import { RotateCcw } from 'lucide-react'

interface HandlePoint {
  x: number
  y: number
}

type GlyphKey = 'S' | 'A' | 'G'

interface HandlesState {
  h1: HandlePoint
  h2: HandlePoint
  h3: HandlePoint
  h4: HandlePoint
}

const PRESETS: Record<
  GlyphKey,
  {
    code: string
    label: string
    anchors: { p0: HandlePoint; p1: HandlePoint; p2: HandlePoint; p3: HandlePoint; p4: HandlePoint }
    handles: HandlesState
  }
> = {
  S: {
    code: 'U+0053',
    label: 'Subqi /S',
    anchors: {
      p0: { x: 298, y: 122 },
      p1: { x: 210, y: 66 },
      p2: { x: 210, y: 220 },
      p3: { x: 210, y: 374 },
      p4: { x: 122, y: 318 },
    },
    handles: {
      h1: { x: 118, y: 66 },
      h2: { x: 112, y: 204 },
      h3: { x: 308, y: 236 },
      h4: { x: 302, y: 374 },
    },
  },
  A: {
    code: 'U+0041',
    label: 'Amir /A',
    anchors: {
      p0: { x: 112, y: 374 },
      p1: { x: 210, y: 66 },
      p2: { x: 308, y: 374 },
      p3: { x: 146, y: 266 },
      p4: { x: 274, y: 266 },
    },
    handles: {
      h1: { x: 144, y: 240 },
      h2: { x: 184, y: 132 },
      h3: { x: 236, y: 132 },
      h4: { x: 276, y: 240 },
    },
  },
  G: {
    code: 'U+0047',
    label: 'Glyph /G',
    anchors: {
      p0: { x: 304, y: 126 },
      p1: { x: 214, y: 66 },
      p2: { x: 108, y: 220 },
      p3: { x: 222, y: 374 },
      p4: { x: 306, y: 234 },
    },
    handles: {
      h1: { x: 124, y: 66 },
      h2: { x: 108, y: 150 },
      h3: { x: 108, y: 318 },
      h4: { x: 314, y: 374 },
    },
  },
}

function toUpm(x: number, y: number) {
  const upmX = Math.round(((x - 60) / 300) * 700)
  const upmY = Math.round(((374 - y) / 308) * 720)
  return { x: upmX, y: upmY }
}

export function BezierSpecimen() {
  const svgRef = useRef<SVGSVGElement | null>(null)
  const [glyph, setGlyph] = useState<GlyphKey>('S')
  const [handles, setHandles] = useState<HandlesState>(PRESETS.S.handles)
  const [strokeW, setStrokeW] = useState<number>(36)
  const [activeKey, setActiveKey] = useState<keyof HandlesState | null>(null)
  const [showMetrics, setShowMetrics] = useState(true)
  const [showNodes, setShowNodes] = useState(true)
  const [hasInteracted, setHasInteracted] = useState(false)

  const preset = PRESETS[glyph]
  const A = preset.anchors

  const switchGlyph = (next: GlyphKey) => {
    setGlyph(next)
    setHandles(PRESETS[next].handles)
    setActiveKey(null)
    setHasInteracted(false)
  }

  const handlePointerDown = (key: keyof HandlesState) => (e: React.PointerEvent<SVGCircleElement>) => {
    e.currentTarget.setPointerCapture(e.pointerId)
    setActiveKey(key)
    setHasInteracted(true)
  }

  const handlePointerMove = (e: React.PointerEvent<SVGSVGElement>) => {
    if (!activeKey || !svgRef.current) return
    const rect = svgRef.current.getBoundingClientRect()
    const scaleX = 420 / rect.width
    const scaleY = 440 / rect.height
    const rawX = (e.clientX - rect.left) * scaleX
    const rawY = (e.clientY - rect.top) * scaleY
    setHandles((prev) => ({
      ...prev,
      [activeKey]: {
        x: Math.round(Math.max(44, Math.min(376, rawX))),
        y: Math.round(Math.max(36, Math.min(404, rawY))),
      },
    }))
  }

  const handlePointerUp = () => setActiveKey(null)

  const resetHandles = () => {
    setHandles(preset.handles)
    setStrokeW(36)
    setActiveKey(null)
    setHasInteracted(false)
  }

  let pathD = ''
  let tangentPairs: Array<[HandlePoint, HandlePoint]> = []

  if (glyph === 'S') {
    const hTopRight = { x: 2 * A.p1.x - handles.h1.x, y: handles.h1.y }
    const hBotLeft = { x: 2 * A.p3.x - handles.h4.x, y: handles.h4.y }
    pathD = [
      `M ${A.p0.x} ${A.p0.y}`,
      `C ${hTopRight.x} ${hTopRight.y}, ${A.p1.x + 56} ${A.p1.y}, ${A.p1.x} ${A.p1.y}`,
      `C ${handles.h1.x} ${handles.h1.y}, ${handles.h2.x} ${handles.h2.y}, ${A.p2.x} ${A.p2.y}`,
      `C ${handles.h3.x} ${handles.h3.y}, ${handles.h4.x} ${handles.h4.y}, ${A.p3.x} ${A.p3.y}`,
      `C ${A.p3.x - 56} ${A.p3.y}, ${hBotLeft.x} ${hBotLeft.y}, ${A.p4.x} ${A.p4.y}`,
    ].join(' ')
    tangentPairs = [
      [A.p1, handles.h1],
      [A.p2, handles.h2],
      [A.p2, handles.h3],
      [A.p3, handles.h4],
    ]
  } else if (glyph === 'A') {
    pathD = [
      `M ${A.p0.x} ${A.p0.y}`,
      `C ${handles.h1.x} ${handles.h1.y}, ${handles.h2.x} ${handles.h2.y}, ${A.p1.x} ${A.p1.y}`,
      `C ${handles.h3.x} ${handles.h3.y}, ${handles.h4.x} ${handles.h4.y}, ${A.p2.x} ${A.p2.y}`,
      `M ${A.p3.x} ${A.p3.y} L ${A.p4.x} ${A.p4.y}`,
    ].join(' ')
    tangentPairs = [
      [A.p0, handles.h1],
      [A.p1, handles.h2],
      [A.p1, handles.h3],
      [A.p2, handles.h4],
    ]
  } else {
    pathD = [
      `M ${A.p0.x} ${A.p0.y}`,
      `C ${A.p0.x - 16} ${A.p1.y}, ${A.p1.x + 52} ${A.p1.y}, ${A.p1.x} ${A.p1.y}`,
      `C ${handles.h1.x} ${handles.h1.y}, ${handles.h2.x} ${handles.h2.y}, ${A.p2.x} ${A.p2.y}`,
      `C ${handles.h3.x} ${handles.h3.y}, ${handles.h4.x} ${handles.h4.y}, ${A.p3.x} ${A.p3.y}`,
      `C ${A.p4.x} ${A.p3.y}, ${A.p4.x} ${A.p4.y + 40}, ${A.p4.x} ${A.p4.y}`,
      `L 222 ${A.p4.y}`,
    ].join(' ')
    tangentPairs = [
      [A.p1, handles.h1],
      [A.p2, handles.h2],
      [A.p2, handles.h3],
      [A.p3, handles.h4],
    ]
  }

  const activePoint = activeKey ? handles[activeKey] : handles.h1
  const upm = toUpm(activePoint.x, activePoint.y)

  return (
    <div className="border border-[var(--ink)]/20 bg-[var(--surface)] flex flex-col shadow-[0_24px_60px_-28px_rgba(0,0,0,0.18)]">
      {/* Top Drafting Bar */}
      <div className="flex flex-wrap items-center justify-between gap-2 px-4 py-2.5 border-b border-[var(--rule)] bg-[var(--surface-subtle)]/40">
        {/* Glyph Switcher */}
        <div className="flex items-center gap-1">
          {(['S', 'A', 'G'] as GlyphKey[]).map((g) => (
            <button
              key={g}
              type="button"
              onClick={() => switchGlyph(g)}
              className={`w-9 h-9 text-xs font-mono-tech font-medium border transition-colors cursor-pointer ${
                glyph === g
                  ? 'border-[var(--accent)] bg-[var(--accent)] text-[var(--on-accent)]'
                  : 'border-[var(--rule)] bg-[var(--surface)] text-[var(--ink-secondary)] hover:border-[var(--ink)] hover:text-[var(--ink)]'
              }`}
              aria-label={`Switch interactive glyph to ${g}`}
            >
              /{g}
            </button>
          ))}
          <span className="ml-2 font-mono-tech text-[11px] text-[var(--ink-muted)] hidden sm:inline">
            {preset.code}
          </span>
        </div>

        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => setShowMetrics((v) => !v)}
            className={`px-3 h-9 text-xs font-mono-tech border transition-colors cursor-pointer ${
              showMetrics
                ? 'border-[var(--ink)] bg-[var(--ink)] text-[var(--canvas)]'
                : 'border-[var(--rule)] text-[var(--ink-secondary)] hover:border-[var(--ink)]'
            }`}
          >
            Metrics
          </button>
          <button
            type="button"
            onClick={() => setShowNodes((v) => !v)}
            className={`px-3 h-9 text-xs font-mono-tech border transition-colors cursor-pointer ${
              showNodes
                ? 'border-[var(--accent)] bg-[var(--accent)] text-[var(--on-accent)]'
                : 'border-[var(--rule)] text-[var(--ink-secondary)] hover:border-[var(--ink)]'
            }`}
          >
            Nodes
          </button>
          <button
            type="button"
            onClick={resetHandles}
            aria-label="Reset Bezier handles"
            title="Reset curve"
            className="w-9 h-9 flex items-center justify-center border border-[var(--rule)] text-[var(--ink-secondary)] hover:border-[var(--ink)] hover:text-[var(--ink)] transition-colors cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Interactive SVG Drafting Canvas */}
      <div className="relative bg-[var(--surface)] select-none">
        {/* Subtle blueprint dot matrix */}
        <div
          className="absolute inset-0 pointer-events-none opacity-45"
          style={{
            backgroundImage: 'radial-gradient(var(--rule) 1px, transparent 1px)',
            backgroundSize: '20px 20px',
          }}
        />

        <svg
          ref={svgRef}
          viewBox="0 0 420 440"
          className="w-full h-auto block max-h-[380px] sm:max-h-[430px] relative z-10"
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onPointerCancel={handlePointerUp}
          role="img"
          aria-label={`Interactive Bezier glyph specimen for letter ${glyph}. Drag the blue handles to sculpt the curve.`}
        >
          {showMetrics && (
            <g className="text-[var(--rule)]" stroke="currentColor" strokeWidth="1">
              <line x1="210" y1="20" x2="210" y2="420" strokeDasharray="3 4" opacity="0.7" />
              <line x1="24" y1="66" x2="396" y2="66" />
              <line x1="24" y1="146" x2="396" y2="146" strokeDasharray="4 4" opacity="0.7" />
              <line x1="24" y1="220" x2="396" y2="220" strokeDasharray="2 4" opacity="0.55" />
              <line x1="24" y1="374" x2="396" y2="374" />
              <line x1="24" y1="414" x2="396" y2="414" strokeDasharray="4 4" opacity="0.55" />
              <line x1="88" y1="40" x2="88" y2="405" strokeDasharray="2 4" opacity="0.5" />
              <line x1="332" y1="40" x2="332" y2="405" strokeDasharray="2 4" opacity="0.5" />

              <g className="font-mono-tech fill-[var(--ink-muted)]" stroke="none" fontSize="9.5">
                <text x="26" y="61">CAP 720</text>
                <text x="26" y="141">X-H 510</text>
                <text x="26" y="369">BASE 0</text>
                <text x="26" y="409">DESC -200</text>
                <text x="340" y="61" textAnchor="start">RSB</text>
              </g>
            </g>
          )}

          {/* Sculptural Letterform */}
          <path
            d={pathD}
            fill="none"
            stroke="var(--ink)"
            strokeWidth={strokeW}
            strokeLinecap="butt"
            strokeLinejoin="round"
          />

          {/* Inner Spine */}
          {showNodes && (
            <path d={pathD} fill="none" stroke="var(--accent)" strokeWidth="1.35" opacity="0.9" />
          )}

          {/* Tangent Arms & Draggable Handles */}
          {showNodes && (
            <g>
              <g stroke="var(--accent)" strokeWidth="1.25" opacity="0.8">
                {tangentPairs.map(([anchor, ctrl], i) => (
                  <line key={i} x1={anchor.x} y1={anchor.y} x2={ctrl.x} y2={ctrl.y} />
                ))}
              </g>

              {Object.values(A).map((pt, idx) => (
                <rect
                  key={idx}
                  x={pt.x - 4}
                  y={pt.y - 4}
                  width="8"
                  height="8"
                  fill="var(--surface)"
                  stroke="var(--accent)"
                  strokeWidth="1.75"
                />
              ))}

              {(Object.keys(handles) as Array<keyof HandlesState>).map((key) => {
                const pt = handles[key]
                const isActive = activeKey === key
                return (
                  <g key={key}>
                    <circle
                      cx={pt.x}
                      cy={pt.y}
                      r="19"
                      fill="transparent"
                      className="cursor-grab active:cursor-grabbing touch-none"
                      onPointerDown={handlePointerDown(key)}
                    />
                    <circle
                      cx={pt.x}
                      cy={pt.y}
                      r={isActive ? 8 : 6}
                      fill={isActive ? 'var(--accent)' : 'var(--surface)'}
                      stroke="var(--accent)"
                      strokeWidth="2.2"
                      className="pointer-events-none transition-all duration-75"
                    />
                  </g>
                )
              })}
            </g>
          )}
        </svg>
      </div>

      {/* Bottom Live Controls & UPM Readout */}
      <div className="flex flex-wrap items-center justify-between gap-3 px-4 py-2.5 border-t border-[var(--rule)] bg-[var(--surface-subtle)]/50 font-mono-tech text-xs text-[var(--ink-secondary)]">
        <label className="flex items-center gap-2">
          <span>Weight {strokeW}</span>
          <input
            type="range"
            min={14}
            max={54}
            value={strokeW}
            onChange={(e) => setStrokeW(Number(e.target.value))}
            className="w-20 accent-[var(--accent)] cursor-pointer"
          />
        </label>

        <span className="text-[var(--ink-muted)]">
          {hasInteracted
            ? activeKey
              ? `${activeKey.toUpperCase()} (${upm.x}, ${upm.y})`
              : `Custom (${upm.x}, ${upm.y}) UPM`
            : 'Drag blue handles to sculpt'}
        </span>
      </div>
    </div>
  )
}
