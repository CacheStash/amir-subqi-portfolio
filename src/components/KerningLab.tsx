import { useEffect, useState } from 'react'
import { FOUNDRY_FONT_SPECS, fetchDisplayBuffer } from '../utils/displayMetricsLoader'

const PAIRS = [
  { left: 'A', right: 'V', kern: -68 },
  { left: 'T', right: 'o', kern: -46 },
  { left: 'W', right: 'a', kern: -52 },
  { left: 'T', right: 'y', kern: -42 },
]

/**
 * Optical Kerning Pass rendered in Amir's real Kovanov typeface (loaded in RAM).
 */
export function KerningLab() {
  const [opticalKern, setOpticalKern] = useState(true)
  const [ready, setReady] = useState(false)

  useEffect(() => {
    let mounted = true
    fetchDisplayBuffer(FOUNDRY_FONT_SPECS.kovanov).then(() => {
      if (mounted) setReady(true)
    })
    return () => {
      mounted = false
    }
  }, [])

  return (
    <div className="border border-[var(--rule)] bg-[var(--surface)] p-5 sm:p-6">
      <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-[var(--rule)]">
        <div>
          <h3 className="text-base font-medium text-[var(--ink)]">
            Optical Kerning Pass · Kovanov
          </h3>
          <p className="text-sm text-[var(--ink-secondary)] mt-0.5">
            Toggle raw bounding-box spacing against optical pair compensation in Kovanov.
          </p>
        </div>

        <div className="inline-flex border border-[var(--rule)] bg-[var(--canvas)] p-0.5">
          <button
            type="button"
            onClick={() => setOpticalKern(false)}
            className={`px-3.5 h-10 text-xs font-mono-tech transition-colors cursor-pointer ${
              !opticalKern
                ? 'bg-[var(--ink)] text-[var(--canvas)]'
                : 'text-[var(--ink-secondary)] hover:text-[var(--ink)]'
            }`}
          >
            Raw Metrics
          </button>
          <button
            type="button"
            onClick={() => setOpticalKern(true)}
            className={`px-3.5 h-10 text-xs font-mono-tech transition-colors cursor-pointer ${
              opticalKern
                ? 'bg-[var(--accent)] text-[var(--on-accent)]'
                : 'text-[var(--ink-secondary)] hover:text-[var(--ink)]'
            }`}
          >
            Optical Kern
          </button>
        </div>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-4 divide-y sm:divide-y-0 sm:divide-x divide-[var(--rule)] pt-5">
        {PAIRS.map((pair) => {
          const marginEm = opticalKern ? `${pair.kern / 1000}em` : '0.03em'
          return (
            <div key={`${pair.left}${pair.right}`} className="py-3 sm:py-2 px-3 flex flex-col items-center">
              <div
                style={{
                  fontFamily: `'${FOUNDRY_FONT_SPECS.kovanov.family}', Georgia, serif`,
                  opacity: ready ? 1 : 0.4,
                }}
                className="text-5xl sm:text-6xl text-[var(--ink)] leading-none select-none flex items-baseline transition-opacity"
                aria-label={`Kerning pair ${pair.left}${pair.right} in Kovanov`}
              >
                <span className="border-x border-dashed border-[var(--rule)] px-0.5">{pair.left}</span>
                <span
                  className="border-x border-dashed border-[var(--accent)]/50 px-0.5 transition-[margin] duration-200"
                  style={{ marginLeft: marginEm }}
                >
                  {pair.right}
                </span>
              </div>
              <span className="font-mono-tech text-xs mt-3 text-[var(--ink-muted)]">
                {opticalKern ? `${pair.kern} u` : '0 u'}
              </span>
            </div>
          )
        })}
      </div>
    </div>
  )
}
