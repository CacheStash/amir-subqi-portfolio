import { useEffect, useRef } from 'react'

/**
 * Interactive Frosted-Glass Ambient Light Orbs for Dark Mode.
 * Renders diffused volumetric Cobalt & Emerald-Sapphire glows drifting behind
 * frosted obsidian glass, with a primary light source smoothly trailing the cursor.
 */
export function AmbientGlassOrbs({ dark }: { dark: boolean }) {
  const followRef = useRef<HTMLDivElement | null>(null)

  useEffect(() => {
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const finePointer = window.matchMedia('(pointer: fine)').matches
    if (prefersReduced || !finePointer || !dark) return

    let targetX = window.innerWidth * 0.55
    let targetY = window.innerHeight * 0.35
    let curX = targetX
    let curY = targetY
    let rafId = 0
    let active = false

    const tick = () => {
      curX += (targetX - curX) * 0.055
      curY += (targetY - curY) * 0.055
      if (followRef.current) {
        followRef.current.style.transform = `translate3d(${curX}px, ${curY}px, 0) translate(-50%, -50%)`
      }
      if (Math.hypot(targetX - curX, targetY - curY) > 0.5) {
        rafId = requestAnimationFrame(tick)
      } else {
        active = false
      }
    }

    const onMove = (e: PointerEvent) => {
      targetX = e.clientX
      targetY = e.clientY
      if (!active) {
        active = true
        rafId = requestAnimationFrame(tick)
      }
    }

    if (followRef.current) {
      followRef.current.style.transform = `translate3d(${curX}px, ${curY}px, 0) translate(-50%, -50%)`
    }

    window.addEventListener('pointermove', onMove, { passive: true })
    return () => {
      cancelAnimationFrame(rafId)
      window.removeEventListener('pointermove', onMove)
    }
  }, [dark])

  if (!dark) return null

  return (
    <div
      aria-hidden="true"
      className="fixed inset-0 z-0 pointer-events-none overflow-hidden select-none"
    >
      {/* 1. Primary Cursor-Following Cobalt Light Behind Frosted Glass */}
      <div
        ref={followRef}
        className="absolute top-0 left-0 w-[620px] h-[620px] rounded-full will-change-transform opacity-45"
        style={{
          background:
            'radial-gradient(circle, rgba(45, 114, 255, 0.42) 0%, rgba(0, 68, 255, 0.16) 42%, rgba(0, 0, 0, 0) 72%)',
          filter: 'blur(72px)',
        }}
      />

      {/* 2. Slow Drifting Upper-Right Sapphire Beam */}
      <div
        className="absolute -top-32 right-[-10%] w-[560px] h-[560px] rounded-full animate-orb-slow opacity-35"
        style={{
          background:
            'radial-gradient(circle, rgba(77, 136, 255, 0.34) 0%, rgba(28, 63, 180, 0.12) 48%, rgba(0, 0, 0, 0) 74%)',
          filter: 'blur(90px)',
        }}
      />

      {/* 3. Slow Drifting Lower-Left Deep Emerald-Teal Glow */}
      <div
        className="absolute bottom-[-18%] left-[-8%] w-[580px] h-[580px] rounded-full animate-orb-reverse opacity-30"
        style={{
          background:
            'radial-gradient(circle, rgba(32, 138, 92, 0.34) 0%, rgba(15, 64, 46, 0.12) 48%, rgba(0, 0, 0, 0) 74%)',
          filter: 'blur(96px)',
        }}
      />

      {/* Subtle Frosted-Glass Diffusion Grain */}
      <div
        className="absolute inset-0 opacity-[0.035] mix-blend-overlay"
        style={{
          backgroundImage:
            'radial-gradient(rgba(255,255,255,0.6) 0.7px, transparent 0.7px)',
          backgroundSize: '3px 3px',
        }}
      />
    </div>
  )
}
