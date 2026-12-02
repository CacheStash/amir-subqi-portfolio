import { useEffect, useState } from 'react'
import { KOVANOV_DATA } from '../data/kovanovOutlines'

/**
 * Full-screen 0 -> 100% Foundry Preloader.
 * Reveals the Kovanov Black /S contour bottom-to-top via clip-path, then dissolves
 * cleanly into the hero. Automatically skipped under prefers-reduced-motion.
 */
export function Preloader() {
  const [pct, setPct] = useState(0)
  const [exiting, setExiting] = useState(false)
  const [done, setDone] = useState(false)

  useEffect(() => {
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (prefersReduced) {
      setDone(true)
      return
    }

    let rafId = 0
    const duration = 950 // crisp ~0.95s ramp so it feels cinematic without stalling
    const start = performance.now()

    const tick = (now: number) => {
      const elapsed = now - start
      const t = Math.min(1, elapsed / duration)
      // Smooth cubic-out acceleration
      const eased = 1 - Math.pow(1 - t, 2.4)
      const next = Math.round(eased * 100)
      setPct(next)

      if (t < 1) {
        rafId = requestAnimationFrame(tick)
      } else {
        window.setTimeout(() => setExiting(true), 140)
        window.setTimeout(() => setDone(true), 760)
      }
    }

    rafId = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(rafId)
  }, [])

  if (done) return null

  const glyph = KOVANOV_DATA.heroGlyphs.S
  const b = glyph.bbox
  const pad = 40
  const vb = `${b.minX - pad} ${b.minY - pad} ${b.maxX - b.minX + pad * 2} ${b.maxY - b.minY + pad * 2}`

  return (
    <div
      aria-hidden="true"
      className={`fixed inset-0 z-[200] bg-[#0d0d0c] text-[#f2f0ea] flex flex-col justify-between p-6 sm:p-10 transition-all duration-600 ease-[cubic-bezier(0.83,0,0.17,1)] ${
        exiting ? 'opacity-0 -translate-y-4 pointer-events-none' : 'opacity-100 translate-y-0'
      }`}
    >
      {/* Top Bar */}
      <div className="flex items-center justify-between font-mono-tech text-xs text-[#7d7a72]">
        <span className="inline-flex items-center gap-2">
          <span className="inline-block w-2 h-2 bg-[#4d88ff]" />
          AMIR SUBQI — FOUNDRY INDEX
        </span>
        <span>YOGYAKARTA · ID</span>
      </div>

      {/* Center Clip-Path Revealed Kovanov /S Monogram */}
      <div className="relative flex items-center justify-center flex-1 my-6">
        <div className="relative w-[min(46vmin,340px)] h-[min(46vmin,340px)]">
          {/* Base muted outline */}
          <svg viewBox={vb} className="w-full h-full absolute inset-0" preserveAspectRatio="xMidYMid meet">
            <path d={glyph.d} fillRule="evenodd" fill="#1b1b19" stroke="#2c2b28" strokeWidth="3" />
          </svg>

          {/* Cobalt Blue bottom-to-top clip-path fill */}
          <svg
            viewBox={vb}
            className="w-full h-full absolute inset-0"
            preserveAspectRatio="xMidYMid meet"
            style={{ clipPath: `inset(${100 - pct}% 0 0 0)` }}
          >
            <path d={glyph.d} fillRule="evenodd" fill="#0044ff" />
          </svg>
        </div>
      </div>

      {/* Bottom Counter */}
      <div className="flex items-end justify-between gap-4">
        <span className="font-mono-tech text-xs text-[#7d7a72] uppercase">
          Loading foundry specimens
        </span>
        <div className="font-medium tracking-[-0.04em] leading-none tabular text-[clamp(3.75rem,11vw,9.5rem)] text-[#f2f0ea]">
          {String(pct).padStart(2, '0')}
          <sup className="text-[0.3em] text-[#4d88ff] font-mono-tech ml-1 align-super">%</sup>
        </div>
      </div>
    </div>
  )
}
