import { useEffect, useRef, useState } from 'react'

const MANIFESTO_WORDS = [
  'Twelve',
  'years.',
  'Zero',
  'office',
  'jobs.',
  'Every',
  'typeface,',
  'brand',
  'mark,',
  'and',
  'foundry',
  'system',
  'engineered',
  'independently',
  'in',
  'Yogyakarta',
  '—',
  'built',
  'with',
  'precision',
  'to',
  'outlast',
  'trends.',
]

const ACCENT_WORDS = new Set(['Twelve', 'Zero', 'typeface,', 'browser', 'independently', 'precision'])

/**
 * Scroll-scrubbed kinetic typography band.
 * Pure lightweight scroll progress (0 external animation libs) for silky 60fps word reveal.
 */
export function ScrollManifesto() {
  const sectionRef = useRef<HTMLElement | null>(null)
  const [progress, setProgress] = useState(0.25)

  useEffect(() => {
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (prefersReduced) {
      setProgress(1)
      return
    }

    let rafId = 0
    const compute = () => {
      if (!sectionRef.current) return
      const rect = sectionRef.current.getBoundingClientRect()
      const vh = window.innerHeight || 800
      // Starts revealing as section enters lower 85% of viewport, completes near top 25%
      const start = vh * 0.88
      const end = vh * 0.18
      const raw = (start - rect.top) / (start - end + rect.height * 0.35)
      setProgress(Math.max(0.08, Math.min(1, raw)))
    }

    const onScroll = () => {
      cancelAnimationFrame(rafId)
      rafId = requestAnimationFrame(compute)
    }

    compute()
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', onScroll, { passive: true })
    return () => {
      cancelAnimationFrame(rafId)
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', onScroll)
    }
  }, [])

  return (
    <section
      ref={sectionRef}
      className="bg-[#0d0d0c] text-[#f2f0ea] border-b border-[#262522] relative overflow-hidden"
    >
      {/* Subtle vertical Swiss registration lines */}
      <div
        className="max-w-[1440px] mx-auto px-5 sm:px-8 lg:px-12 py-24 sm:py-32 lg:py-40 relative"
      >
        <div className="flex flex-wrap items-center justify-between gap-4 pb-10 mb-10 border-b border-[#262522] font-mono-tech text-xs text-[#8a877e]">
          <span>INDEPENDENT MANIFESTO · 2012—2026</span>
          <span className="text-[#4d88ff]">
            SCROLL PROGRESS {Math.round(progress * 100)}%
          </span>
        </div>

        <p className="text-[2rem] sm:text-5xl lg:text-[4.25rem] font-medium tracking-[-0.035em] leading-[1.1] max-w-[24ch] flex flex-wrap gap-x-[0.26em] gap-y-[0.08em]">
          {MANIFESTO_WORDS.map((word, idx) => {
            const threshold = idx / MANIFESTO_WORDS.length
            const lit = progress >= threshold
            const isAccent = ACCENT_WORDS.has(word)
            return (
              <span
                key={`${word}-${idx}`}
                className={`transition-all duration-300 ${
                  lit
                    ? isAccent
                      ? 'text-[#4d88ff] font-serif-display italic font-normal'
                      : 'text-[#f2f0ea]'
                    : 'text-[#2c2b28]'
                }`}
              >
                {word}
              </span>
            )
          })}
        </p>

        <div className="mt-14 pt-8 border-t border-[#262522] grid grid-cols-1 sm:grid-cols-3 gap-6 text-sm">
          <div>
            <span className="font-mono-tech text-xs text-[#7d7a72] block">ARCHITECTURE</span>
            <p className="mt-1.5 text-[#d8d5cc]">Native serverless storefronts — built from scratch, no CMS bloat.</p>
          </div>
          <div>
            <span className="font-mono-tech text-xs text-[#7d7a72] block">FOUNDRIES</span>
            <p className="mt-1.5 text-[#d8d5cc]">Direct commercial licensing via Subqi Studio &amp; Bombastype.</p>
          </div>
          <div>
            <span className="font-mono-tech text-xs text-[#7d7a72] block">CRAFT</span>
            <p className="mt-1.5 text-[#d8d5cc]">Precision OpenType contours, variable axes &amp; chromatic layers.</p>
          </div>
        </div>
      </div>
    </section>
  )
}
