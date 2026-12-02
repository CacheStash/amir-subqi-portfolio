import { useRef, useState } from 'react'
import { RotateCcw } from 'lucide-react'

interface HandlePoint {
  x: number
  y: number
}

interface HandlesState {
  h1: HandlePoint // Top outer bowl control
  h2: HandlePoint // Upper spine inflection control
  h3: HandlePoint // Lower spine inflection control
  h4: HandlePoint // Bottom outer bowl control
}

const DEFAULT_HANDLES: HandlesState = {
  h1: { x: 118, y: 66 },
  h2: { x: 112, y: 204 },
  h3: { x: 308, y: 236 },
  h4: { x: 302, y: 374 },
}

// Anchors for a sculptural geometric-editorial 'S' spine in a 420x440 viewBox
const ANCHORS = {
  p0: { x: 298, y: 122 }, // Upper right terminal
  p1: { x: 210, y: 66 },  // Top apex
  p2: { x: 210, y: 220 }, // Center inflection
  p3: { x: 210, y: 374 }, // Bottom apex
  p4: { x: 122, y: 318 }, // Lower left terminal
}

function toUpm(x: number, y: number) {
  const upmX = Math.round(((x - 60) / 300) * 700)
  const upmY = Math.round(((374 - y) / 308) * 720)
  return { x: upmX, y: upmY }
}

export function BezierSpecimen() {
  const svgRef = useRef<SVGSVGElement | null>(null)
  const [handles, setHandles] = useState<HandlesState>(DEFAULT_HANDLES)
  const [activeKey, setActiveKey] = useState<keyof HandlesState | null>(null)
  const [showMetrics, setShowMetrics] = useState(true)
  const [showNodes, setShowNodes] = useState(true)
  const [hasInteracted, setHasInteracted] = useState(false)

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
    const clampedX = Math.max(44, Math.min(376, rawX))
    const clampedY = Math.max(36, Math.min(404, rawY))

    setHandles((prev) => ({
      ...prev,
      [activeKey]: { x: Math.round(clampedX), y: Math.round(clampedY) },
    }))
  }

  const handlePointerUp = () => {
    setActiveKey(null)
  }

  const resetHandles = () => {
    setHandles(DEFAULT_HANDLES)
    setActiveKey(null)
    setHasInteracted(false)
  }

  // Symmetrical opposite handles for smooth C1 continuity across apex & center
  const hTopRight = { x: 2 * ANCHORS.p1.x - handles.h1.x, y: handles.h1.y }
  const hBotLeft = { x: 2 * ANCHORS.p3.x - handles.h4.x, y: handles.h4.y }

  const pathD = [
    `M ${ANCHORS.p0.x} ${ANCHORS.p0.y}`,
    `C ${hTopRight.x} ${hTopRight.y}, ${ANCHORS.p1.x + 56} ${ANCHORS.p1.y}, ${ANCHORS.p1.x} ${ANCHORS.p1.y}`,
    `C ${handles.h1.x} ${handles.h1.y}, ${handles.h2.x} ${handles.h2.y}, ${ANCHORS.p2.x} ${ANCHORS.p2.y}`,
    `C ${handles.h3.x} ${handles.h3.y}, ${handles.h4.x} ${handles.h4.y}, ${ANCHORS.p3.x} ${ANCHORS.p3.y}`,
    `C ${ANCHORS.p3.x - 56} ${ANCHORS.p3.y}, ${hBotLeft.x} ${hBotLeft.y}, ${ANCHORS.p4.x} ${ANCHORS.p4.y}`,
  ].join(' ')

  const activePoint = activeKey ? handles[activeKey] : handles.h1
  const upm = toUpm(activePoint.x, activePoint.y)

  return (
    <div className="border border-[var(--rule)] bg-[var(--surface)] flex flex-col">
      {/* Top Drafting Bar */}
      <div className="flex flex-wrap items-center justify-between gap-2 px-4 py-2.5 border-b border-[var(--rule)]">
        <div className="flex items-center gap-2">
          <span className="inline-block w-2 h-2 bg-[var(--accent)]" aria-hidden="true" />
          <span className="font-mono-tech text-xs text-[var(--ink-secondary)]">
            U+0053 · Glyph /S
          </span>
        </div>

        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => setShowMetrics((v) => !v)}
            className={`px-3 h-10 text-xs font-mono-tech border transition-colors cursor-pointer ${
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
            className={`px-3 h-10 text-xs font-mono-tech border transition-colors cursor-pointer ${
              showNodes
                ? 'border-[var(--accent)] bg-[var(--accent)] text-[var(--on-accent)]'
                : 'border-[var(--rule)] text-[var(--ink-secondary)] hover:border-[var(--ink)]'
            }`}
          >
            Handles
          </button>
          <button
            type="button"
            onClick={resetHandles}
            aria-label="Reset Bezier handles"
            title="Reset curve"
            className="w-10 h-10 flex items-center justify-center border border-[var(--rule)] text-[var(--ink-secondary)] hover:border-[var(--ink)] hover:text-[var(--ink)] transition-colors cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Interactive SVG Drafting Canvas */}
      <div className="relative bg-[var(--surface)] select-none">
        <svg
          ref={svgRef}
          viewBox="0 0 420 440"
          className="w-full h-auto block max-h-[380px] sm:max-h-[420px]"
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onPointerCancel={handlePointerUp}
          role="img"
          aria-label="Interactive Bezier curve glyph specimen for letter S. Drag the blue control handles to reshape the letterform."
        >
          {/* Subtle architectural crosshair grid */}
          {showMetrics && (
            <g className="text-[var(--rule)]" stroke="currentColor" strokeWidth="1">
              <line x1="210" y1="20" x2="210" y2="420" strokeDasharray="3 4" opacity="0.7" />
              <line x1="24" y1="66" x2="396" y2="66" />
              <line x1="24" y1="146" x2="396" y2="146" strokeDasharray="4 4" opacity="0.7" />
              <line x1="24" y1="220" x2="396" y2="220" strokeDasharray="2 4" opacity="0.55" />
              <line x1="24" y1="374" x2="396" y2="374" />
              <line x1="24" y1="414" x2="396" y2="414" strokeDasharray="4 4" opacity="0.55" />

              {/* Left Sidebearing & Right Sidebearing */}
              <line x1="88" y1="40" x2="88" y2="405" strokeDasharray="2 4" opacity="0.5" />
              <line x1="332" y1="40" x2="332" y2="405" strokeDasharray="2 4" opacity="0.5" />

              {/* Metric labels */}
              <g className="font-mono-tech fill-[var(--ink-muted)]" stroke="none" fontSize="9.5">
                <text x="26" y="61">CAP 720</text>
                <text x="26" y="141">X-H 510</text>
                <text x="26" y="369">BASE 0</text>
                <text x="26" y="409">DESC -200</text>
                <text x="340" y="61" textAnchor="start">RSB</text>
              </g>
            </g>
          )}

          {/* Sculptural Letterform Stroke */}
          <path
            d={pathD}
            fill="none"
            stroke="var(--ink)"
            strokeWidth="38"
            strokeLinecap="butt"
            strokeLinejoin="round"
          />

          {/* Inner Hairline Spine for Precision Readability */}
          {showNodes && (
            <path
              d={pathD}
              fill="none"
              stroke="var(--accent)"
              strokeWidth="1.25"
              opacity="0.85"
            />
          )}

          {/* Tangent Arms & Draggable Bezier Control Handles */}
          {showNodes && (
            <g>
              {/* Tangent lines */}
              <g stroke="var(--accent)" strokeWidth="1.25" opacity="0.75">
                <line x1={ANCHORS.p1.x} y1={ANCHORS.p1.y} x2={handles.h1.x} y2={handles.h1.y} />
                <line x1={ANCHORS.p2.x} y1={ANCHORS.p2.y} x2={handles.h2.x} y2={handles.h2.y} />
                <line x1={ANCHORS.p2.x} y1={ANCHORS.p2.y} x2={handles.h3.x} y2={handles.h3.y} />
                <line x1={ANCHORS.p3.x} y1={ANCHORS.p3.y} x2={handles.h4.x} y2={handles.h4.y} />
              </g>

              {/* On-curve anchor squares */}
              {Object.values(ANCHORS).map((pt, idx) => (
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

              {/* Draggable off-curve control circles */}
              {(Object.keys(handles) as Array<keyof HandlesState>).map((key) => {
                const pt = handles[key]
                const isActive = activeKey === key
                return (
                  <g key={key}>
                    {/* Generous invisible hit area for touch/pointer */}
                    <circle
                      cx={pt.x}
                      cy={pt.y}
                      r="18"
                      fill="transparent"
                      className="cursor-grab active:cursor-grabbing touch-none"
                      onPointerDown={handlePointerDown(key)}
                    />
                    <circle
                      cx={pt.x}
                      cy={pt.y}
                      r={isActive ? 7.5 : 6}
                      fill={isActive ? 'var(--accent)' : 'var(--surface)'}
                      stroke="var(--accent)"
                      strokeWidth="2"
                      className="pointer-events-none transition-all duration-75"
                    />
                  </g>
                )
              })}
            </g>
          )}
        </svg>
      </div>

      {/* Bottom Telemetry Strip */}
      <div className="flex flex-wrap items-center justify-between gap-2 px-4 py-2.5 border-t border-[var(--rule)] bg-[var(--surface-subtle)]/50 font-mono-tech text-xs text-[var(--ink-secondary)]">
        <span>
          {hasInteracted
            ? activeKey
              ? `Dragging ${activeKey.toUpperCase()} → (${upm.x}, ${upm.y})`
              : `Custom tension · (${upm.x}, ${upm.y}) UPM`
            : 'Drag the blue Bezier handles to sculpt the curve'}
        </span>
        <span className="text-[var(--ink-muted)]">UPM 1000</span>
      </div>
    </div>
  )
}
