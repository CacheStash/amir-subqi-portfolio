interface HalftoneDividerProps {
  fromBg: string
  toColor: string
}

/**
 * Stepped Printmaker Halftone Dot-Matrix transition bridging two contrasting section colors.
 * Pure CSS radial-gradient layers (0 JS cost, 0 DOM bloat).
 */
export function HalftoneDivider({ fromBg, toColor }: HalftoneDividerProps) {
  const rows = [
    { size: 2.5, step: 22 },
    { size: 4.8, step: 22 },
    { size: 7.4, step: 22 },
    { size: 10.2, step: 22 },
  ]

  return (
    <div
      aria-hidden="true"
      style={{ backgroundColor: fromBg }}
      className="w-full overflow-hidden select-none"
    >
      {rows.map((r, i) => (
        <div
          key={i}
          style={{
            height: `${r.step}px`,
            backgroundImage: `radial-gradient(circle, ${toColor} ${r.size}px, transparent ${r.size + 0.5}px)`,
            backgroundSize: `${r.step}px ${r.step}px`,
            backgroundPosition: `${i % 2 === 0 ? 0 : r.step / 2}px center`,
          }}
        />
      ))}
    </div>
  )
}
