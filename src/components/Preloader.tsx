import { useEffect, useState } from 'react'

// Curated celestial star-chart coordinates inside a 320x320 astrolabe reticle
const STARS = [
  { x: 160, y: 42, r: 3.2 },
  { x: 224, y: 74, r: 2.4 },
  { x: 266, y: 136, r: 3.4 },
  { x: 242, y: 214, r: 2.5 },
  { x: 178, y: 268, r: 3.2 },
  { x: 102, y: 250, r: 2.4 },
  { x: 56, y: 184, r: 3.0 },
  { x: 82, y: 104, r: 2.6 },
  { x: 148, y: 122, r: 2.8 },
  { x: 196, y: 164, r: 3.5 },
  { x: 128, y: 194, r: 2.4 },
]

const LINKS: Array<[number, number]> = [
  [0, 1],
  [1, 2],
  [2, 3],
  [3, 4],
  [4, 5],
  [5, 6],
  [6, 7],
  [7, 0],
  [0, 8],
  [8, 9],
  [9, 2],
  [9, 3],
  [8, 10],
  [10, 5],
  [10, 9],
  [7, 8],
]

/**
 * Celestial Constellation Star-Chart 0 -> 100% Preloader.
 * Stars & polygon constellation edges illuminate progressively from 0% to 100%,
 * matching the scroll-aware ScrollConstellation background motif.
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
    const duration = 980
    const start = performance.now()

    const tick = (now: number) => {
      const elapsed = now - start
      const t = Math.min(1, elapsed / duration)
      const eased = 1 - Math.pow(1 - t, 2.3)
      setPct(Math.round(eased * 100))

      if (t < 1) {
        rafId = requestAnimationFrame(tick)
      } else {
        window.setTimeout(() => setExiting(true), 150)
        window.setTimeout(() => setDone(true), 740)
      }
    }

    rafId = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(rafId)
  }, [])

  if (done) return null

  const litStars = Math.ceil((pct / 100) * STARS.length)
  const litLinks = Math.ceil((pct / 100) * LINKS.length)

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
          <span className="inline-block w-2 h-2 rounded-full bg-[#4d88ff]" />
          AMIR SUBQI — TYPE FOUNDRY
        </span>
        <span>YOGYAKARTA · ID</span>
      </div>

      {/* Center Celestial Constellation Reticle */}
      <div className="relative flex items-center justify-center flex-1 my-4">
        <svg
          viewBox="0 0 320 320"
          className="w-[min(56vmin,300px)] h-[min(56vmin,300px)]"
        >
          {/* Subtle Astrolabe Reticle Rings & Axes */}
          <g stroke="#262522" strokeWidth="1" fill="none">
            <circle cx="160" cy="160" r="142" strokeDasharray="3 5" />
            <circle cx="160" cy="160" r="96" strokeDasharray="2 6" opacity="0.7" />
            <circle cx="160" cy="160" r="46" opacity="0.5" />
            <line x1="160" y1="12" x2="160" y2="308" opacity="0.55" />
            <line x1="12" y1="160" x2="308" y2="160" opacity="0.55" />
          </g>

          {/* Progressive Constellation Edges */}
          {LINKS.map(([a, b], i) => {
            const sa = STARS[a]
            const sb = STARS[b]
            const active = i < litLinks
            return (
              <line
                key={i}
                x1={sa.x}
                y1={sa.y}
                x2={sb.x}
                y2={sb.y}
                stroke={active ? '#4d88ff' : '#232220'}
                strokeWidth={active ? 1.25 : 0.75}
                opacity={active ? 0.75 : 0.3}
                className="transition-all duration-200"
              />
            )
          })}

          {/* Progressive Star Nodes */}
          {STARS.map((s, i) => {
            const active = i < litStars
            return (
              <g key={i}>
                {active && (
                  <circle
                    cx={s.x}
                    cy={s.y}
                    r={s.r + 4.5}
                    fill="#4d88ff"
                    opacity="0.18"
                  />
                )}
                <circle
                  cx={s.x}
                  cy={s.y}
                  r={active ? s.r : 1.6}
                  fill={active ? '#f2f0ea' : '#3a3935'}
                  stroke={active ? '#4d88ff' : 'none'}
                  strokeWidth="1.2"
                  className="transition-all duration-200"
                />
              </g>
            )
          })}
        </svg>
      </div>

      {/* Bottom Counter */}
      <div className="flex items-end justify-between gap-4">
        <span className="font-mono-tech text-xs text-[#7d7a72] uppercase">
          Mapping foundry coordinates
        </span>
        <div className="font-medium tracking-[-0.04em] leading-none tabular text-[clamp(3.75rem,11vw,9.5rem)] text-[#f2f0ea]">
          {String(pct).padStart(2, '0')}
          <sup className="text-[0.3em] text-[#4d88ff] font-mono-tech ml-1 align-super">%</sup>
        </div>
      </div>
    </div>
  )
}
