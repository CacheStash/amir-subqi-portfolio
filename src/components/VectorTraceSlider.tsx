import { useRef, useState } from 'react'
import { MoveHorizontal } from 'lucide-react'

/**
 * Interactive Before/After Comparator showcasing Amir's Vector Auto-Tracing Engine:
 * Left = Raw pixelated raster ink scan, Right = Sub-pixel cubic Bezier vector + anchor nodes.
 */
export function VectorTraceSlider() {
  const containerRef = useRef<HTMLDivElement | null>(null)
  const [split, setSplit] = useState(54) // percentage 0..100
  const [dragging, setDragging] = useState(false)

  const updateFromClientX = (clientX: number) => {
    if (!containerRef.current) return
    const rect = containerRef.current.getBoundingClientRect()
    const pct = ((clientX - rect.left) / rect.width) * 100
    setSplit(Math.max(8, Math.min(92, pct)))
  }

  const onPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    e.currentTarget.setPointerCapture(e.pointerId)
    setDragging(true)
    updateFromClientX(e.clientX)
  }

  const onPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!dragging) return
    updateFromClientX(e.clientX)
  }

  const onPointerUp = () => setDragging(false)

  // Sculptural letter 'A' path for tracing demo in 720x340 viewBox
  const outerA =
    'M 218 286 L 340 54 L 386 54 L 508 286 L 444 286 L 416 230 L 306 230 L 278 286 Z'
  const innerA = 'M 326 186 L 396 186 L 361 114 Z'

  const nodes = [
    { x: 218, y: 286, corner: true },
    { x: 340, y: 54, corner: true },
    { x: 386, y: 54, corner: true },
    { x: 508, y: 286, corner: true },
    { x: 444, y: 286, corner: true },
    { x: 416, y: 230, corner: true },
    { x: 306, y: 230, corner: true },
    { x: 278, y: 286, corner: true },
    { x: 326, y: 186, corner: true },
    { x: 396, y: 186, corner: true },
    { x: 361, y: 114, corner: true },
  ]

  return (
    <div className="border border-[var(--rule)] bg-[var(--surface)] overflow-hidden">
      {/* Header bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 px-5 py-3.5 border-b border-[var(--rule)] bg-[var(--surface-subtle)]/50">
        <div className="flex items-center gap-2.5">
          <span className="inline-block w-2 h-2 bg-[var(--accent)]" aria-hidden="true" />
          <span className="font-mono-tech text-xs text-[var(--ink)]">
            VECTOR AUTO-TRACING ENGINE · RASTER → CUBIC BEZIER
          </span>
        </div>
        <span className="font-mono-tech text-xs text-[var(--ink-muted)]">
          Drag divider · {Math.round(split)}% traced
        </span>
      </div>

      {/* Interactive Split Stage */}
      <div
        ref={containerRef}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onPointerCancel={onPointerUp}
        className="relative h-[280px] sm:h-[340px] w-full select-none cursor-ew-resize touch-none bg-[var(--canvas)] overflow-hidden"
        role="slider"
        aria-label="Compare raw raster ink scan against traced Bezier vector outline"
        aria-valuemin={8}
        aria-valuemax={92}
        aria-valuenow={Math.round(split)}
        tabIndex={0}
        onKeyDown={(e) => {
          if (e.key === 'ArrowLeft') setSplit((s) => Math.max(8, s - 4))
          if (e.key === 'ArrowRight') setSplit((s) => Math.min(92, s + 4))
        }}
      >
        {/* RIGHT / BASE LAYER: Precision Traced Vector + Anchor Nodes */}
        <div className="absolute inset-0 bg-[#0d0d0c] text-[#f2f0ea]">
          {/* Subtle technical blueprint grid */}
          <div
            className="absolute inset-0 opacity-20"
            style={{
              backgroundImage:
                'linear-gradient(to right, #4d88ff 1px, transparent 1px), linear-gradient(to bottom, #4d88ff 1px, transparent 1px)',
              backgroundSize: '28px 28px',
            }}
          />

          <svg viewBox="0 0 720 340" className="w-full h-full relative z-10">
            {/* Guide lines */}
            <g stroke="#4d88ff" strokeWidth="1" opacity="0.35" strokeDasharray="4 4">
              <line x1="60" y1="54" x2="660" y2="54" />
              <line x1="60" y1="286" x2="660" y2="286" />
              <line x1="361" y1="20" x2="361" y2="320" />
            </g>

            {/* Clean Vector Compound Path */}
            <path
              d={`${outerA} ${innerA}`}
              fillRule="evenodd"
              fill="rgba(77, 136, 255, 0.14)"
              stroke="#4d88ff"
              strokeWidth="2.2"
            />

            {/* Sharp Corner Nodes */}
            {nodes.map((n, i) => (
              <g key={i}>
                <rect
                  x={n.x - 4.5}
                  y={n.y - 4.5}
                  width="9"
                  height="9"
                  fill="#0d0d0c"
                  stroke="#4d88ff"
                  strokeWidth="2"
                />
              </g>
            ))}

            {/* Right-side telemetry annotations */}
            <g className="font-mono-tech" fill="#a5a298" fontSize="11">
              <text x="530" y="92">CORNERS: 11 SHARP</text>
              <text x="530" y="112">TOLERANCE: 0.15px</text>
              <text x="530" y="132" fill="#4d88ff">SUB-PIXEL FIT: OK</text>
            </g>
          </svg>

          <span className="absolute bottom-4 right-4 z-20 font-mono-tech text-[11px] px-2.5 py-1 bg-[#4d88ff] text-[#0a0a0a] font-medium">
            TRACED BEZIER · 11 NODES
          </span>
        </div>

        {/* LEFT CLIPPED LAYER: Raw Pixelated Ink Scan */}
        <div
          className="absolute inset-0 bg-[var(--surface)]"
          style={{ clipPath: `inset(0 ${100 - split}% 0 0)` }}
        >
          {/* Coarse pixel grid */}
          <div
            className="absolute inset-0 opacity-30"
            style={{
              backgroundImage:
                'linear-gradient(to right, var(--rule) 1px, transparent 1px), linear-gradient(to bottom, var(--rule) 1px, transparent 1px)',
              backgroundSize: '12px 12px',
            }}
          />

          <svg viewBox="0 0 720 340" className="w-full h-full relative z-10">
            <defs>
              {/* Simulated raster stair-stepping / noisy ink edges */}
              <filter id="raster-noise" x="-5%" y="-5%" width="110%" height="110%">
                <feTurbulence type="fractalNoise" baseFrequency="0.18" numOctaves="2" result="noise" />
                <feDisplacementMap in="SourceGraphic" in2="noise" scale="7" />
              </filter>
            </defs>

            <path
              d={`${outerA} ${innerA}`}
              fillRule="evenodd"
              fill="var(--ink)"
              opacity="0.88"
              filter="url(#raster-noise)"
            />

            <g className="font-mono-tech" fill="var(--ink-muted)" fontSize="11">
              <text x="48" y="92">INPUT: 72 DPI SCAN</text>
              <text x="48" y="112">EDGES: ALIASED / NOISY</text>
              <text x="48" y="132">FORMAT: BITMAP RASTER</text>
            </g>
          </svg>

          <span className="absolute bottom-4 left-4 z-20 font-mono-tech text-[11px] px-2.5 py-1 border border-[var(--rule)] bg-[var(--canvas)] text-[var(--ink-secondary)]">
            RAW RASTER SCAN
          </span>
        </div>

        {/* Draggable Cobalt Divider Handle */}
        <div
          className="absolute top-0 bottom-0 z-30 w-0.5 bg-[var(--accent)] pointer-events-none"
          style={{ left: `${split}%` }}
        >
          <div className="absolute top-1/2 -translate-y-1/2 -translate-x-1/2 w-11 h-11 bg-[var(--accent)] text-[var(--on-accent)] flex items-center justify-center shadow-lg border-2 border-[var(--surface)]">
            <MoveHorizontal className="w-4 h-4" />
          </div>
        </div>
      </div>
    </div>
  )
}
