import { useRef, useState } from 'react'
import { KOVANOV_DATA, type OutlineNode } from '../data/kovanovOutlines'

type GlyphKey = 'R' | 'K' | 'S'

/**
 * Pure shape-based OpenType Node Inspector using real Kovanov Black contours.
 * Features a true 2.6x optical magnifying loupe on hover.
 */
export function BezierSpecimen() {
  const [glyphKey, setGlyphKey] = useState<GlyphKey>('S')
  const [showNodes, setShowNodes] = useState(true)
  const [fillMode, setFillMode] = useState<'outline' | 'solid'>('outline')
  const [hoveredNode, setHoveredNode] = useState<OutlineNode | null>(null)
  const [loupe, setLoupe] = useState<{
    px: number
    py: number
    svgX: number
    svgY: number
    span: number
  } | null>(null)

  const stageRef = useRef<HTMLDivElement | null>(null)
  const svgRef = useRef<SVGSVGElement | null>(null)

  const glyph = KOVANOV_DATA.heroGlyphs[glyphKey]
  const b = glyph.bbox

  const pad = 54
  const vbMinX = b.minX - pad
  const vbMinY = b.minY - pad
  const vbWidth = b.maxX - b.minX + pad * 2
  const vbHeight = b.maxY - b.minY + pad * 2

  const smoothCount = glyph.nodes.filter((n) => n.kind === 'smooth').length
  const cornerCount = glyph.nodes.length - smoothCount

  const LOUPE_SIZE_PX = 176
  const ZOOM_FACTOR = 2.6

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.pointerType === 'touch' || !stageRef.current || !svgRef.current) return
    const stageRect = stageRef.current.getBoundingClientRect()
    const svgRect = svgRef.current.getBoundingClientRect()

    const px = e.clientX - stageRect.left
    const py = e.clientY - stageRect.top

    // Exact rendered scale (px per SVG unit) under preserveAspectRatio="xMidYMid meet"
    const pxPerSvgUnit = Math.min(svgRect.width / vbWidth, svgRect.height / vbHeight)
    const renderedW = vbWidth * pxPerSvgUnit
    const renderedH = vbHeight * pxPerSvgUnit
    const offsetX = svgRect.left + (svgRect.width - renderedW) / 2
    const offsetY = svgRect.top + (svgRect.height - renderedH) / 2

    const svgX = vbMinX + (e.clientX - offsetX) / pxPerSvgUnit
    const svgY = vbMinY + (e.clientY - offsetY) / pxPerSvgUnit

    // True optical magnification: 176px loupe displays (176 / pxPerSvgUnit) / ZOOM_FACTOR SVG units
    const span = LOUPE_SIZE_PX / pxPerSvgUnit / ZOOM_FACTOR

    setLoupe({ px, py, svgX, svgY, span })
  }

  const renderGlyphVector = (isZoomed = false) => {
    const strokeW = fillMode === 'solid' ? 1.4 : isZoomed ? 2.2 : 3.4
    const handleStroke = isZoomed ? 1.5 : 2.5
    const handleR = isZoomed ? 5.2 : 7.5
    const smoothR = isZoomed ? 9.5 : 13
    const cornerHalf = isZoomed ? 8.5 : 12

    return (
      <>
        <path
          d={glyph.d}
          fillRule="evenodd"
          fill={fillMode === 'solid' ? 'var(--ink)' : 'var(--accent-soft)'}
          fillOpacity={fillMode === 'solid' ? 0.94 : 0.4}
          stroke="var(--ink)"
          strokeWidth={strokeW}
          strokeLinejoin="miter"
        />

        {showNodes && (
          <g>
            {glyph.handles.map((h, i) => (
              <g key={i}>
                <line
                  x1={h.ax}
                  y1={h.ay}
                  x2={h.hx}
                  y2={h.hy}
                  stroke="#7e7b73"
                  strokeWidth={handleStroke}
                  opacity="0.88"
                />
                <circle
                  cx={h.hx}
                  cy={h.hy}
                  r={handleR}
                  fill="var(--surface)"
                  stroke="#57554f"
                  strokeWidth={handleStroke}
                />
              </g>
            ))}

            {glyph.nodes.map((node, i) => {
              const isHovered = hoveredNode === node
              if (node.kind === 'smooth') {
                return (
                  <circle
                    key={i}
                    cx={node.x}
                    cy={node.y}
                    r={isHovered ? smoothR + 3 : smoothR}
                    fill={isHovered ? '#16a34a' : 'var(--surface)'}
                    stroke="#16a34a"
                    strokeWidth={isZoomed ? 2.6 : 4.2}
                    className={!isZoomed ? 'cursor-crosshair transition-all duration-100' : undefined}
                    onMouseEnter={!isZoomed ? () => setHoveredNode(node) : undefined}
                    onMouseLeave={!isZoomed ? () => setHoveredNode(null) : undefined}
                  />
                )
              }
              const half = isHovered ? cornerHalf + 3 : cornerHalf
              return (
                <rect
                  key={i}
                  x={node.x - half}
                  y={node.y - half}
                  width={half * 2}
                  height={half * 2}
                  fill={isHovered ? '#2563eb' : 'var(--surface)'}
                  stroke="#2563eb"
                  strokeWidth={isZoomed ? 2.6 : 4.2}
                  className={!isZoomed ? 'cursor-crosshair transition-all duration-100' : undefined}
                  onMouseEnter={!isZoomed ? () => setHoveredNode(node) : undefined}
                  onMouseLeave={!isZoomed ? () => setHoveredNode(null) : undefined}
                />
              )
            })}
          </g>
        )}
      </>
    )
  }

  return (
    <div className="relative z-[20] border border-[var(--ink)]/20 bg-[var(--surface)] flex flex-col shadow-[0_24px_60px_-28px_rgba(0,0,0,0.16)]">
      {/* Top Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-2 px-4 py-2.5 border-b border-[var(--rule)] bg-[var(--surface-subtle)]/40">
        <div className="flex items-center gap-1">
          {(['S', 'R', 'K'] as GlyphKey[]).map((g) => (
            <button
              key={g}
              type="button"
              onClick={() => {
                setGlyphKey(g)
                setHoveredNode(null)
              }}
              className={`w-9 h-9 text-xs font-mono-tech font-medium border transition-colors cursor-pointer ${
                glyphKey === g
                  ? 'border-[var(--accent)] bg-[var(--accent)] text-[var(--on-accent)]'
                  : 'border-[var(--rule)] bg-[var(--surface)] text-[var(--ink-secondary)] hover:border-[var(--ink)] hover:text-[var(--ink)]'
              }`}
              aria-label={`Inspect real Kovanov Black glyph ${g}`}
            >
              /{g}
            </button>
          ))}
          <span className="ml-2 font-mono-tech text-[11px] text-[var(--ink-muted)] hidden sm:inline">
            Kovanov Black · {glyph.code}
          </span>
        </div>

        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => setFillMode((v) => (v === 'outline' ? 'solid' : 'outline'))}
            className={`px-3 h-9 text-xs font-mono-tech border transition-colors cursor-pointer ${
              fillMode === 'solid'
                ? 'border-[var(--ink)] bg-[var(--ink)] text-[var(--canvas)]'
                : 'border-[var(--rule)] text-[var(--ink-secondary)] hover:border-[var(--ink)]'
            }`}
          >
            {fillMode === 'outline' ? 'Outline' : 'Filled'}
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
        </div>
      </div>

      {/* Pure Large Shape Canvas + True 2.6x Optical Magnifying Loupe */}
      <div
        ref={stageRef}
        onPointerMove={handlePointerMove}
        onPointerLeave={() => setLoupe(null)}
        className="relative bg-[var(--surface)] select-none overflow-hidden p-4 sm:p-6 cursor-crosshair"
      >
        <svg
          ref={svgRef}
          viewBox={`${vbMinX} ${vbMinY} ${vbWidth} ${vbHeight}`}
          className="w-full h-[340px] sm:h-[430px] block"
          preserveAspectRatio="xMidYMid meet"
          role="img"
          aria-label={`OpenType contour outline of Kovanov Black letter ${glyphKey} highlighting nodes at extremes.`}
        >
          {renderGlyphVector(false)}
        </svg>

        {loupe && (
          <div
            aria-hidden="true"
            style={{
              left: `${loupe.px}px`,
              top: `${loupe.py}px`,
              width: `${LOUPE_SIZE_PX}px`,
              height: `${LOUPE_SIZE_PX}px`,
            }}
            className="hidden sm:block pointer-events-none absolute -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-[var(--accent)] bg-[var(--surface)] shadow-[0_20px_48px_rgba(0,0,0,0.32)] overflow-hidden z-30"
          >
            <svg
              viewBox={`${loupe.svgX - loupe.span / 2} ${loupe.svgY - loupe.span / 2} ${loupe.span} ${loupe.span}`}
              className="w-full h-full block"
              preserveAspectRatio="xMidYMid meet"
            >
              {renderGlyphVector(true)}
            </svg>
            <div className="absolute inset-0 pointer-events-none flex items-center justify-center">
              <div className="w-3.5 h-px bg-[var(--accent)]/60" />
              <div className="h-3.5 w-px bg-[var(--accent)]/60 absolute" />
            </div>
            <span className="absolute bottom-2 left-1/2 -translate-x-1/2 font-mono-tech text-[9px] px-1.5 py-0.5 bg-[var(--accent)] text-[var(--on-accent)]">
              2.6×
            </span>
          </div>
        )}
      </div>

      {/* Bottom Telemetry Bar */}
      <div className="flex flex-wrap items-center justify-between gap-2 px-4 py-2.5 border-t border-[var(--rule)] bg-[var(--surface-subtle)]/50 font-mono-tech text-xs text-[var(--ink-secondary)]">
        <span>
          {hoveredNode
            ? `${hoveredNode.kind.toUpperCase()} NODE · (${Math.round(hoveredNode.x)}, ${Math.round(-hoveredNode.y)}) UPM`
            : `${cornerCount} corner · ${smoothCount} extreme smooth · Hover to inspect 2.6×`}
        </span>
        <span className="text-[var(--ink-muted)]">Subqi Studio</span>
      </div>
    </div>
  )
}
