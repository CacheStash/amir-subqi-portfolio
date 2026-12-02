import { useEffect, useRef, useState } from 'react'

type OrbTone = 'default' | 'cobalt' | 'orange'

const TONE_GRADIENTS: Record<OrbTone, { dark: string; light: string }> = {
  default: {
    dark: 'radial-gradient(circle, rgba(64, 130, 255, 0.28) 0%, rgba(0, 68, 255, 0.1) 44%, rgba(0, 0, 0, 0) 72%)',
    light: 'radial-gradient(circle, rgba(0, 68, 255, 0.22) 0%, rgba(232, 68, 20, 0.08) 46%, rgba(0, 0, 0, 0) 72%)',
  },
  cobalt: {
    // Soft luminous ice-cyan / pearl sheen over #0044ff Cobalt Blue
    dark: 'radial-gradient(circle, rgba(180, 232, 255, 0.32) 0%, rgba(110, 195, 255, 0.13) 44%, rgba(0, 0, 0, 0) 72%)',
    light: 'radial-gradient(circle, rgba(180, 232, 255, 0.32) 0%, rgba(110, 195, 255, 0.13) 44%, rgba(0, 0, 0, 0) 72%)',
  },
  orange: {
    // Soft warm sunlit amber-cream glow over #e84414 Signal Orange
    dark: 'radial-gradient(circle, rgba(255, 234, 178, 0.34) 0%, rgba(255, 192, 105, 0.13) 44%, rgba(0, 0, 0, 0) 72%)',
    light: 'radial-gradient(circle, rgba(255, 234, 178, 0.34) 0%, rgba(255, 192, 105, 0.13) 44%, rgba(0, 0, 0, 0) 72%)',
  },
}

/**
 * Interactive Frosted-Glass Ambient Light Orbs across EVERY section.
 * - Background drifting orbs breathe behind dark surfaces (z-0)
 * - Cursor-following diffused light orb glides smoothly across all sections (z-25, pointer-events-none)
 *   and automatically cross-fades its hue when entering Cobalt Blue or Signal Orange sections.
 */
export function AmbientGlassOrbs({ dark }: { dark: boolean }) {
  const followRef = useRef<HTMLDivElement | null>(null)
  const [tone, setTone] = useState<OrbTone>('default')

  useEffect(() => {
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const finePointer = window.matchMedia('(pointer: fine)').matches
    if (prefersReduced || !finePointer) return

    let targetX = window.innerWidth * 0.55
    let targetY = window.innerHeight * 0.35
    let curX = targetX
    let curY = targetY
    let rafId = 0
    let active = false
    let lastTone: OrbTone = 'default'

    const tick = () => {
      curX += (targetX - curX) * 0.06
      curY += (targetY - curY) * 0.06
      if (followRef.current) {
        followRef.current.style.transform = `translate3d(${curX}px, ${curY}px, 0) translate(-50%, -50%)`
      }
      if (Math.hypot(targetX - curX, targetY - curY) > 0.5) {
        rafId = requestAnimationFrame(tick)
      } else {
        active = false
      }
    }

    const detectTone = (clientX: number, clientY: number) => {
      const el = document.elementFromPoint(clientX, clientY) as HTMLElement | null
      const sectionTone = (el?.closest('[data-orb-tone]')?.getAttribute('data-orb-tone') ??
        'default') as OrbTone
      if (sectionTone !== lastTone) {
        lastTone = sectionTone
        setTone(sectionTone)
      }
    }

    const onMove = (e: PointerEvent) => {
      targetX = e.clientX
      targetY = e.clientY
      detectTone(e.clientX, e.clientY)
      if (!active) {
        active = true
        rafId = requestAnimationFrame(tick)
      }
    }

    const onScroll = () => {
      detectTone(targetX, targetY)
    }

    if (followRef.current) {
      followRef.current.style.transform = `translate3d(${curX}px, ${curY}px, 0) translate(-50%, -50%)`
    }

    window.addEventListener('pointermove', onMove, { passive: true })
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => {
      cancelAnimationFrame(rafId)
      window.removeEventListener('pointermove', onMove)
      window.removeEventListener('scroll', onScroll)
    }
  }, [])

  const modeKey = dark ? 'dark' : 'light'

  return (
    <>
      {/* Ambient slow-drifting background glows (Dark & Inverted Light Mode) */}
      <div
        aria-hidden="true"
        className="fixed inset-0 z-0 pointer-events-none overflow-hidden select-none"
      >
        <div
          className={`absolute -top-32 right-[-10%] w-[560px] h-[560px] rounded-full animate-orb-slow transition-opacity duration-500 ${
            dark ? 'opacity-35' : 'opacity-25'
          }`}
          style={{
            background: dark
              ? 'radial-gradient(circle, rgba(77, 136, 255, 0.34) 0%, rgba(28, 63, 180, 0.12) 48%, rgba(0, 0, 0, 0) 74%)'
              : 'radial-gradient(circle, rgba(0, 68, 255, 0.26) 0%, rgba(77, 136, 255, 0.09) 48%, rgba(0, 0, 0, 0) 74%)',
            filter: 'blur(90px)',
          }}
        />
        <div
          className={`absolute bottom-[-18%] left-[-8%] w-[580px] h-[580px] rounded-full animate-orb-reverse transition-opacity duration-500 ${
            dark ? 'opacity-28' : 'opacity-22'
          }`}
          style={{
            background: dark
              ? 'radial-gradient(circle, rgba(232, 68, 20, 0.24) 0%, rgba(120, 38, 14, 0.1) 48%, rgba(0, 0, 0, 0) 74%)'
              : 'radial-gradient(circle, rgba(232, 68, 20, 0.22) 0%, rgba(255, 130, 68, 0.08) 48%, rgba(0, 0, 0, 0) 74%)',
            filter: 'blur(96px)',
          }}
        />
        <div
          className="absolute inset-0 opacity-[0.03] mix-blend-overlay"
          style={{
            backgroundImage: dark
              ? 'radial-gradient(rgba(255,255,255,0.6) 0.7px, transparent 0.7px)'
              : 'radial-gradient(rgba(17,17,16,0.5) 0.7px, transparent 0.7px)',
            backgroundSize: '3px 3px',
          }}
        />
      </div>

      {/* Universal Section-Aware Interactive Cursor Orb (glides over every section with smooth hue cross-fade) */}
      <div
        aria-hidden="true"
        className="fixed inset-0 z-[25] pointer-events-none overflow-hidden select-none hidden md:block"
      >
        <div
          ref={followRef}
          className="absolute top-0 left-0 w-[560px] h-[560px] rounded-full will-change-transform"
        >
          {(['default', 'cobalt', 'orange'] as OrbTone[]).map((t) => (
            <div
              key={t}
              className="absolute inset-0 rounded-full transition-opacity duration-500 ease-out"
              style={{
                opacity: tone === t ? 1 : 0,
                background: TONE_GRADIENTS[t][modeKey],
                filter: 'blur(68px)',
              }}
            />
          ))}
        </div>
      </div>
    </>
  )
}
