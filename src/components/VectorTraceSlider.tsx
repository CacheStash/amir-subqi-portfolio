import { useRef, useState } from 'react'
import { MoveHorizontal } from 'lucide-react'
import { KOVANOV_DATA } from '../data/kovanovOutlines'

/**
 * Interactive Vector Proof Comparator using real Kovanov SemiBold contours ("SUBQI"):
 * Left = Colored editorial display block, Right = OpenType outline with nodes at extremes & Bezier handles.
 */
export function VectorTraceSlider() {
  const containerRef = useRef<HTMLDivElement | null>(null)
  const [split, setSplit] = useState(50)
  const [dragging, setDragging] = useState(false)

  const word = KOVANOV_DATA.traceWord
  const m = KOVANOV_DATA.metrics
  const totalNodes = word.glyphs.reduce((sum, g) => sum + g.nodes.length, 0)
  const totalHandles = word.glyphs.reduce((sum, g) => sum + g.handles.length, 0)

  const padX = 160
  const vbMinX = -padX
  const vbWidth = word.totalWidth + padX * 2
  const vbMinY = -m.ascender - 70
  const vbHeight = m.ascender - m.descender + 140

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

  return (
    <div className="border border-[var(--rule)] bg-[var(--surface)] overflow-hidden">
      {/* Header Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 px-5 py-3.5 border-b border-[var(--rule)] bg-[var(--surface-subtle)]/50">
        <div className="flex items-center gap-2.5">
          <span className="inline-block w-2 h-2 bg-[var(--accent)]" aria-hidden="true" />
          <span className="font-mono-tech text-xs text-[var(--ink)]">
            VECTOR OUTLINE &amp; NODES AT EXTREMES · KOVANOV SEMIBOLD
          </span>
        </div>
        <span className="font-mono-tech text-xs text-[var(--ink-muted)]">
          Drag divider · {totalNodes} nodes · {totalHandles} Bezier handles
        </span>
      </div>

      {/* Interactive Split Stage */}
      <div
        ref={containerRef}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onPointerCancel={onPointerUp}
        className="relative h-[260px] sm:h-[340px] lg:h-[380px] w-full select-none cursor-ew-resize touch-none overflow-hidden"
        role="slider"
        aria-label="Compare solid colored Kovanov display typography against its OpenType Bezier outline with nodes at extremes"
        aria-valuemin={8}
        aria-valuemax={92}
        aria-valuenow={Math.round(split)}
        tabIndex={0}
        onKeyDown={(e) => {
          if (e.key === 'ArrowLeft') setSplit((s) => Math.max(8, s - 4))
          if (e.key === 'ArrowRight') setSplit((s) => Math.min(92, s + 4))
        }}
      >
        {/* RIGHT / BASE LAYER: OpenType Outline + Nodes at Extremes + Bezier Handles */}
        <div className="absolute inset-0 z-0 bg-[#faf9f5] dark:bg-[#0d0d0c]">
          <div
            className="absolute inset-0 opacity-30"
            style={{
              backgroundImage:
                'linear-gradient(to right, var(--rule) 1px, transparent 1px), linear-gradient(to bottom, var(--rule) 1px, transparent 1px)',
              backgroundSize: '28px 28px',
            }}
          />

          <svg
            viewBox={`${vbMinX} ${vbMinY} ${vbWidth} ${vbHeight}`}
            className="w-full h-full relative z-10"
            preserveAspectRatio="xMidYMid meet"
          >
            {/* Alignment Zones & Guides */}
            <rect x={vbMinX} y={-m.capHeight - 18} width={vbWidth} height={20} fill="#d6b892" opacity="0.24" />
            <rect x={vbMinX} y={0} width={vbWidth} height={20} fill="#d6b892" opacity="0.24" />
            <line x1={vbMinX} y1={-m.capHeight} x2={vbMinX + vbWidth} y2={-m.capHeight} stroke="#e05a47" strokeWidth="2" opacity="0.4" />
            <line x1={vbMinX} y1={0} x2={vbMinX + vbWidth} y2={0} stroke="#e05a47" strokeWidth="2" opacity="0.4" />

            {word.glyphs.map((g, gi) => (
              <g key={`${g.char}-${gi}`} transform={`translate(${g.offsetX}, 0)`}>
                {/* Sidebearing hairline */}
                <line x1={0} y1={vbMinY} x2={0} y2={vbMinY + vbHeight} stroke="#e05a47" strokeWidth="1.5" opacity="0.22" />

                {/* Crisp OpenType Contour Outline */}
                <path
                  d={g.d}
                  fillRule="evenodd"
                  fill="rgba(0, 68, 255, 0.06)"
                  stroke="var(--ink)"
                  strokeWidth="4.2"
                />

                {/* Off-curve Bezier handles */}
                {g.handles.map((h, hi) => (
                  <g key={hi}>
                    <line
                      x1={h.ax}
                      y1={h.ay}
                      x2={h.hx}
                      y2={h.hy}
                      stroke="#8e8b82"
                      strokeWidth="2.4"
                      opacity="0.8"
                    />
                    <circle
                      cx={h.hx}
                      cy={h.hy}
                      r="6.5"
                      fill="var(--surface)"
                      stroke="#6b6860"
                      strokeWidth="2.4"
                    />
                  </g>
                ))}

                {/* On-curve nodes: Blue Square (Corner) + Green Circle (Smooth Extreme) */}
                {g.nodes.map((n, ni) =>
                  n.kind === 'smooth' ? (
                    <circle
                      key={ni}
                      cx={n.x}
                      cy={n.y}
                      r="10"
                      fill="var(--surface)"
                      stroke="#16a34a"
                      strokeWidth="3.8"
                    />
                  ) : (
                    <rect
                      key={ni}
                      x={n.x - 9}
                      y={n.y - 9}
                      width="18"
                      height="18"
                      fill="var(--surface)"
                      stroke="#2563eb"
                      strokeWidth="3.8"
                    />
                  ),
                )}
              </g>
            ))}
          </svg>

          <span className="absolute bottom-4 right-4 z-20 font-mono-tech text-[11px] px-2.5 py-1 bg-[var(--ink)] text-[var(--canvas)]">
            NODES AT EXTREMES · {totalNodes} PTS
          </span>
        </div>

        {/* LEFT CLIPPED LAYER: Solid Colored Typography Block */}
        <div
          className="absolute inset-0 z-20 bg-[#0044ff]"
          style={{ clipPath: `inset(0 ${100 - split}% 0 0)` }}
        >
          <svg
            viewBox={`${vbMinX} ${vbMinY} ${vbWidth} ${vbHeight}`}
            className="w-full h-full relative z-10"
            preserveAspectRatio="xMidYMid meet"
          >
            {word.glyphs.map((g, gi) => (
              <g key={`${g.char}-${gi}`} transform={`translate(${g.offsetX}, 0)`}>
                <path d={g.d} fillRule="evenodd" fill="#faf9f5" />
              </g>
            ))}
          </svg>

          <span className="absolute bottom-4 left-4 z-20 font-mono-tech text-[11px] px-2.5 py-1 bg-white text-[#0044ff] font-medium">
            SOLID COLOR BLOCK · KOVANOV
          </span>
        </div>

        {/* Draggable Divider Handle */}
        <div
          className="absolute top-0 bottom-0 z-30 w-0.5 bg-[var(--ink)] pointer-events-none"
          style={{ left: `${split}%` }}
        >
          <div className="absolute top-1/2 -translate-y-1/2 -translate-x-1/2 w-11 h-11 bg-[var(--ink)] text-[var(--canvas)] flex items-center justify-center shadow-lg border-2 border-[var(--surface)]">
            <MoveHorizontal className="w-4 h-4" />
          </div>
        </div>
      </div>
    </div>
  )
}
