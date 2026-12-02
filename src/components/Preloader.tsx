import { useEffect, useState } from 'react'

/**
 * Pure Neo-Swiss 0 -> 100% Preloader (no letter monogram).
 * Crisp Cobalt hairline progress bar + monumental tabular percentage counter.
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
    const duration = 900
    const start = performance.now()

    const tick = (now: number) => {
      const elapsed = now - start
      const t = Math.min(1, elapsed / duration)
      const eased = 1 - Math.pow(1 - t, 2.4)
      setPct(Math.round(eased * 100))

      if (t < 1) {
        rafId = requestAnimationFrame(tick)
      } else {
        window.setTimeout(() => setExiting(true), 120)
        window.setTimeout(() => setDone(true), 700)
      }
    }

    rafId = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(rafId)
  }, [])

  if (done) return null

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
          AMIR SUBQI — TYPE FOUNDRY
        </span>
        <span>YOGYAKARTA · ID</span>
      </div>

      {/* Center Minimal Swiss Progress Rule */}
      <div className="w-full max-w-2xl mx-auto">
        <div className="h-px w-full bg-[#262522] relative overflow-hidden">
          <div
            className="absolute inset-y-0 left-0 bg-[#4d88ff] transition-[width] duration-75"
            style={{ width: `${pct}%` }}
          />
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
