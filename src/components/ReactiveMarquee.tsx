import { useEffect, useRef } from 'react'

const ITEMS = [
  'SUBQI STUDIO',
  'BOMBASTYPE FOUNDRY',
  'ROTTEN BANQUET',
  'KOVANOV',
  'ALSTORIA',
  'BRISWOOD',
  'BILGOSIA',
  'ROYAL GRANDE VF',
  'OPENTYPE ENGINEERING',
  'CUSTOM LOGOTYPES',
]

/**
 * Scroll-velocity reactive marquee:
 * - Glides continuously at a calm base speed
 * - Reverses direction immediately when scrolling UP vs DOWN
 * - Accelerates smoothly with scroll velocity and decays back to base speed
 */
export function ReactiveMarquee() {
  const trackRef = useRef<HTMLDivElement | null>(null)
  const pausedRef = useRef(false)

  useEffect(() => {
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (prefersReduced) return

    let offset = 0
    let direction = -1 // -1 = left (default on scroll down), +1 = right (on scroll up)
    let boost = 0
    let lastScrollY = window.scrollY
    let lastTime = performance.now()
    let rafId = 0

    const onScroll = () => {
      const currentY = window.scrollY
      const delta = currentY - lastScrollY
      lastScrollY = currentY
      if (Math.abs(delta) > 0.5) {
        direction = delta > 0 ? -1 : 1
        boost = Math.min(18, boost + Math.abs(delta) * 0.22)
      }
    }

    const tick = (now: number) => {
      const dt = Math.min(48, now - lastTime) / 16.67
      lastTime = now

      if (trackRef.current && !pausedRef.current) {
        const halfWidth = trackRef.current.scrollWidth / 2
        if (halfWidth > 0) {
          const speed = (0.85 + boost) * dt
          offset += direction * speed
          boost *= Math.pow(0.9, dt)
          if (boost < 0.02) boost = 0

          if (offset <= -halfWidth) offset += halfWidth
          if (offset >= 0) offset -= halfWidth

          trackRef.current.style.transform = `translate3d(${offset}px, 0, 0)`
        }
      }
      rafId = requestAnimationFrame(tick)
    }

    window.addEventListener('scroll', onScroll, { passive: true })
    rafId = requestAnimationFrame(tick)

    return () => {
      window.removeEventListener('scroll', onScroll)
      cancelAnimationFrame(rafId)
    }
  }, [])

  return (
    <div
      className="border-b border-[var(--rule)] bg-[var(--ink)] text-[var(--canvas)] py-4 overflow-hidden select-none"
      onMouseEnter={() => {
        pausedRef.current = true
      }}
      onMouseLeave={() => {
        pausedRef.current = false
      }}
      aria-hidden="true"
    >
      <div
        ref={trackRef}
        className="flex w-max items-center will-change-transform font-mono-tech text-xs sm:text-sm tracking-[0.14em]"
      >
        {[...ITEMS, ...ITEMS].map((item, idx) => (
          <span key={idx} className="inline-flex items-center gap-8 pr-8 shrink-0">
            <span>{item}</span>
            <span className="inline-block w-2 h-2 bg-[var(--accent)]" />
          </span>
        ))}
      </div>
    </div>
  )
}
