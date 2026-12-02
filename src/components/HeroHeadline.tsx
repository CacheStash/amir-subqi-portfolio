import { useEffect, useRef, useState } from 'react'

interface TokenItem {
  kind: 'word' | 'capsule'
  text?: string
  accent?: boolean
  serifItalic?: boolean
  src?: string
  alt?: string
}

const LINES: Array<{ drift: number; tokens: TokenItem[] }> = [
  {
    drift: -1,
    tokens: [
      { kind: 'word', text: 'Typefaces,' },
      {
        kind: 'capsule',
        src: '/previews/kovanov-capsule.webp',
        alt: 'Kovanov typeface preview by Subqi Studio',
      },
    ],
  },
  {
    drift: 1,
    tokens: [
      { kind: 'word', text: 'marks,', accent: true, serifItalic: true },
      { kind: 'word', text: 'and' },
      { kind: 'word', text: 'craft' },
    ],
  },
  {
    drift: -0.8,
    tokens: [
      { kind: 'word', text: 'built' },
      { kind: 'word', text: 'to' },
      { kind: 'word', text: 'last.' },
      {
        kind: 'capsule',
        src: '/previews/briswood-capsule.webp',
        alt: 'Briswood layered typeface preview by Bombastype Foundry',
      },
    ],
  },
]

/**
 * Monumental Hero Headline with:
 * - 2 inline rounded-full preview capsules (Kovanov & Briswood)
 * - Opposing horizontal scroll drift (lines shear left/right as you scroll)
 * - Proximity optical-focus hover blur across individual characters
 */
export function HeroHeadline() {
  const [cursor, setCursor] = useState<{ x: number; y: number } | null>(null)
  const [scrollShift, setScrollShift] = useState(0)
  const charRefs = useRef<Array<HTMLSpanElement | null>>([])

  useEffect(() => {
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (prefersReduced) return

    let rafId = 0
    const update = () => {
      // Normalized scroll progress over the first 600px of scroll
      const clamped = Math.min(1, Math.max(0, window.scrollY / 600))
      setScrollShift(clamped)
    }

    const onScroll = () => {
      cancelAnimationFrame(rafId)
      rafId = requestAnimationFrame(update)
    }

    update()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => {
      cancelAnimationFrame(rafId)
      window.removeEventListener('scroll', onScroll)
    }
  }, [])

  let globalCharIdx = 0

  return (
    <h1
      onMouseMove={(e) => setCursor({ x: e.clientX, y: e.clientY })}
      onMouseLeave={() => setCursor(null)}
      className="text-[2.65rem] sm:text-6xl lg:text-[4.85rem] xl:text-[5.3rem] font-medium tracking-[-0.04em] leading-[1.02] text-[var(--ink)] select-none"
    >
      {LINES.map((line, lineIdx) => {
        const txPct = (line.drift * scrollShift * 5.2).toFixed(2)
        return (
          <span key={lineIdx} className="block overflow-x-clip overflow-y-visible pb-[0.16em] -mb-[0.14em]">
            <span
              style={{ transform: `translate3d(${txPct}%, 0, 0)` }}
              className="inline-flex flex-wrap items-center gap-x-[0.22em] gap-y-2 will-change-transform transition-transform duration-75"
            >
              {line.tokens.map((tok, tokIdx) => {
                if (tok.kind === 'capsule' && tok.src) {
                  return (
                    <span
                      key={`${lineIdx}-${tokIdx}`}
                      className="inline-flex items-center align-middle h-[0.68em] w-[1.68em] rounded-full overflow-hidden border border-[var(--ink)]/20 bg-[var(--surface-subtle)] shrink-0 shadow-sm transition-transform duration-300 hover:scale-105"
                    >
                      <img
                        src={tok.src}
                        alt={tok.alt ?? ''}
                        className="w-full h-full object-cover"
                        loading="eager"
                      />
                    </span>
                  )
                }

                const text = tok.text ?? ''
                return (
                  <span
                    key={`${lineIdx}-${tokIdx}`}
                    className={`inline-block ${
                      tok.serifItalic ? 'font-serif-display italic font-normal' : ''
                    } ${tok.accent ? 'text-[var(--accent)]' : ''}`}
                  >
                    {Array.from(text).map((ch) => {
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
                )
              })}
            </span>
          </span>
        )
      })}
    </h1>
  )
}
