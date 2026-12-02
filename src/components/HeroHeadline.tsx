import { useRef, useState } from 'react'

interface WordToken {
  text: string
  accent?: boolean
  serifItalic?: boolean
}

const LINES: WordToken[][] = [
  [
    { text: 'Typefaces,' },
    { text: 'marks,', accent: true, serifItalic: true },
  ],
  [
    { text: 'and' },
    { text: 'the' },
    { text: 'tools' },
  ],
  [
    { text: 'that' },
    { text: 'build' },
    { text: 'them.' },
  ],
]

/**
 * Interactive proximity optical-focus hover effect on the Hero display headline.
 * As the cursor moves across characters, nearby letters smoothly shift optical blur
 * and subtle lift — inspired by optical loupe inspection in type design.
 */
export function HeroHeadline() {
  const containerRef = useRef<HTMLHeadingElement | null>(null)
  const [cursor, setCursor] = useState<{ x: number; y: number } | null>(null)
  const charRefs = useRef<Array<HTMLSpanElement | null>>([])

  let globalCharIdx = 0

  const handleMouseMove = (e: React.MouseEvent<HTMLHeadingElement>) => {
    setCursor({ x: e.clientX, y: e.clientY })
  }

  return (
    <h1
      ref={containerRef}
      onMouseMove={handleMouseMove}
      onMouseLeave={() => setCursor(null)}
      className="text-[2.85rem] sm:text-6xl lg:text-[5.25rem] font-medium tracking-[-0.04em] leading-[0.98] text-[var(--ink)] select-none"
    >
      {LINES.map((line, lineIdx) => (
        <span key={lineIdx} className="block">
          {line.map((word, wordIdx) => (
            <span
              key={`${lineIdx}-${wordIdx}`}
              className={`inline-block mr-[0.22em] last:mr-0 ${
                word.serifItalic ? 'font-serif-display italic font-normal' : ''
              } ${word.accent ? 'text-[var(--accent)]' : ''}`}
            >
              {Array.from(word.text).map((ch) => {
                const idx = globalCharIdx++
                let blurPx = 0
                let liftY = 0

                if (cursor && charRefs.current[idx]) {
                  const rect = charRefs.current[idx]!.getBoundingClientRect()
                  const cx = rect.left + rect.width / 2
                  const cy = rect.top + rect.height / 2
                  const dist = Math.hypot(cursor.x - cx, cursor.y - cy)
                  const radius = 125
                  if (dist < radius) {
                    const intensity = 1 - dist / radius
                    // Smooth Gaussian-like optical focus blur right under pointer
                    blurPx = Number((intensity * intensity * 5.2).toFixed(2))
                    liftY = Number((-intensity * 3).toFixed(2))
                  }
                }

                return (
                  <span
                    key={idx}
                    ref={(el) => {
                      charRefs.current[idx] = el
                    }}
                    style={{
                      filter: blurPx > 0.05 ? `blur(${blurPx}px)` : undefined,
                      transform: liftY !== 0 ? `translateY(${liftY}px)` : undefined,
                    }}
                    className="inline-block transition-[filter,transform] duration-150 ease-out will-change-transform"
                  >
                    {ch}
                  </span>
                )
              })}
            </span>
          ))}
        </span>
      ))}
    </h1>
  )
}
