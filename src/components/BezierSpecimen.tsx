import { useState } from 'react'
import { KOVANOV_DATA, type OutlineNode } from '../data/kovanovOutlines'

type GlyphKey = 'R' | 'K' | 'S'

/**
 * Shape-based OpenType Node Inspector using real Kovanov SemiBold contours.
 * Styled after professional font editors: alignment zones, blue corner squares,
 * green smooth extreme circles, and off-curve Bezier handles.
 */
export function BezierSpecimen() {
  const [glyphKey, setGlyphKey] = useState<GlyphKey>('R')
  const [showMetrics, setShowMetrics] = useState(true)
  const [showNodes, setShowNodes] = useState(true)
  const [fillMode, setFillMode] = useState<'outline' | 'solid'>('outline')
  const [hoveredNode, setHoveredNode] = useState<OutlineNode | null>(null)

  const glyph = KOVANOV_DATA.heroGlyphs[glyphKey]
  const m = KOVANOV_DATA.metrics

  // Compute clean padded SVG viewBox around the real glyph metrics
  const padX = 110
  const vbMinX = -padX
  const vbWidth = glyph.advance + padX * 2
  const vbMinY = -m.ascender - 40
  const vbHeight = m.ascender - m.descender + 80

  const smoothCount = glyph.nodes.filter((n) => n.kind === 'smooth').length
  const cornerCount = glyph.nodes.length - smoothCount

  return (
    <div className="border border-[var(--ink)]/20 bg-[var(--surface)] flex flex-col shadow-[0_24px_60px_-28px_rgba(0,0,0,0.16)]">
      {/* Top Font-Editor Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-2 px-4 py-2.5 border-b border-[var(--rule)] bg-[var(--surface-subtle)]/40">
        <div className="flex items-center gap-1">
          {(['R', 'K', 'S'] as GlyphKey[]).map((g) => (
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
              aria-label={`Inspect real Kovanov glyph ${g}`}
            >
              /{g}
            </button>
          ))}
          <span className="ml-2 font-mono-tech text-[11px] text-[var(--ink-muted)] hidden sm:inline">
            Kovanov · {glyph.code}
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
            onClick={() => setShowMetrics((v) => !v)}
            className={`px-3 h-9 text-xs font-mono-tech border transition-colors cursor-pointer ${
              showMetrics
                ? 'border-[var(--ink)] bg-[var(--ink)] text-[var(--canvas)]'
                : 'border-[var(--rule)] text-[var(--ink-secondary)] hover:border-[var(--ink)]'
            }`}
          >
            Zones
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

      {/* Real Shape-Based OpenType Canvas */}
      <div className="relative bg-[var(--surface)] select-none overflow-hidden">
        <svg
          viewBox={`${vbMinX} ${vbMinY} ${vbWidth} ${vbHeight}`}
          className="w-full h-auto block max-h-[410px] sm:max-h-[450px]"
          role="img"
          aria-label={`OpenType contour outline of Kovanov SemiBold letter ${glyphKey} showing nodes at extremes and Bezier handles.`}
        >
          {/* Alignment Zones & Metric Guides (Glyphs-style warm bands + coral guides) */}
          {showMetrics && (
            <g>
              {/* Warm Overshoot Alignment Zones */}
              <rect
                x={vbMinX}
                y={-m.capHeight - 16}
                width={vbWidth}
                height={18}
                fill="#d6b892"
                opacity="0.22"
              />
              <rect
                x={vbMinX}
                y={-m.xHeight - 14}
                width={vbWidth}
                height={16}
                fill="#d6b892"
                opacity="0.18"
              />
              <rect
                x={vbMinX}
                y={0}
                width={vbWidth}
                height={18}
                fill="#d6b892"
                opacity="0.22"
              />

              {/* Horizontal metric hairlines */}
              <g stroke="var(--rule)" strokeWidth="1.5">
                <line x1={vbMinX} y1={-m.capHeight} x2={vbMinX + vbWidth} y2={-m.capHeight} />
                <line x1={vbMinX} y1={-m.xHeight} x2={vbMinX + vbWidth} y2={-m.xHeight} strokeDasharray="6 6" />
                <line x1={vbMinX} y1={0} x2={vbMinX + vbWidth} y2={0} />
                <line x1={vbMinX} y1={-m.descender} x2={vbMinX + vbWidth} y2={-m.descender} strokeDasharray="6 6" opacity="0.6" />
              </g>

              {/* Left & Right Sidebearing Verticals */}
              <g stroke="#e05a47" strokeWidth="1.5" opacity="0.45">
                <line x1={0} y1={vbMinY} x2={0} y2={vbMinY + vbHeight} />
                <line x1={glyph.advance} y1={vbMinY} x2={glyph.advance} y2={vbMinY + vbHeight} />
              </g>

              {/* Metric Labels */}
              <g className="font-mono-tech fill-[var(--ink-muted)]" fontSize="22">
                <text x={vbMinX + 18} y={-m.capHeight - 24}>CAP {m.capHeight}</text>
                <text x={vbMinX + 18} y={-m.xHeight - 22}>X-H {m.xHeight}</text>
                <text x={vbMinX + 18} y={42}>BASE 0</text>
                <text x={glyph.advance + 14} y={-m.capHeight + 24} fill="#e05a47" opacity="0.8">
                  W {glyph.advance}
                </text>
              </g>
            </g>
          )}

          {/* Real OpenType-PS Compound Contour Shape */}
          <path
            d={glyph.d}
            fillRule="evenodd"
            fill={fillMode === 'solid' ? 'var(--ink)' : 'var(--accent-soft)'}
            fillOpacity={fillMode === 'solid' ? 0.94 : 0.45}
            stroke="var(--ink)"
            strokeWidth={fillMode === 'solid' ? 1.5 : 3.2}
            strokeLinejoin="miter"
          />

          {/* Bezier Off-Curve Handles + On-Curve Nodes at Extremes */}
          {showNodes && (
            <g>
              {/* Off-curve tangent arms & control circles */}
              {glyph.handles.map((h, i) => (
                <g key={i}>
                  <line
                    x1={h.ax}
                    y1={h.ay}
                    x2={h.hx}
                    y2={h.hy}
                    stroke="#8e8b82"
                    strokeWidth="2"
                    opacity="0.78"
                  />
                  <circle
                    cx={h.hx}
                    cy={h.hy}
                    r="5.5"
                    fill="var(--surface)"
                    stroke="#6b6860"
                    strokeWidth="2"
                  />
                </g>
              ))}

              {/* On-curve nodes: Blue Square = Corner, Green Circle = Smooth Extreme */}
              {glyph.nodes.map((node, i) => {
                const isHovered = hoveredNode === node
                if (node.kind === 'smooth') {
                  return (
                    <circle
                      key={i}
                      cx={node.x}
                      cy={node.y}
                      r={isHovered ? 12 : 8.5}
                      fill={isHovered ? '#16a34a' : 'var(--surface)'}
                      stroke="#16a34a"
                      strokeWidth="3"
                      className="cursor-crosshair transition-all duration-100"
                      onMouseEnter={() => setHoveredNode(node)}
                      onMouseLeave={() => setHoveredNode(null)}
                    />
                  )
                }
                return (
                  <rect
                    key={i}
                    x={node.x - (isHovered ? 10 : 7.5)}
                    y={node.y - (isHovered ? 10 : 7.5)}
                    width={isHovered ? 20 : 15}
                    height={isHovered ? 20 : 15}
                    fill={isHovered ? '#2563eb' : 'var(--surface)'}
                    stroke="#2563eb"
                    strokeWidth="3"
                    className="cursor-crosshair transition-all duration-100"
                    onMouseEnter={() => setHoveredNode(node)}
                    onMouseLeave={() => setHoveredNode(null)}
                  />
                )
              })}
            </g>
          )}
        </svg>
      </div>

      {/* Bottom Telemetry Bar */}
      <div className="flex flex-wrap items-center justify-between gap-2 px-4 py-2.5 border-t border-[var(--rule)] bg-[var(--surface-subtle)]/50 font-mono-tech text-xs text-[var(--ink-secondary)]">
        <span>
          {hoveredNode
            ? `${hoveredNode.kind.toUpperCase()} NODE · (${Math.round(hoveredNode.x)}, ${Math.round(-hoveredNode.y)}) UPM`
            : `${cornerCount} corner · ${smoothCount} extreme smooth · ${glyph.handles.length} handles`}
        </span>
        <span className="text-[var(--ink-muted)]">Subqi Studio · UPM {m.upm}</span>
      </div>
    </div>
  )
}
