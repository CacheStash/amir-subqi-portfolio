import { useEffect, useRef } from 'react'

interface StarNode {
  nx: number // normalized 0..1
  ny: number // normalized 0..1
  r: number
  phase: number
  isPrimary: boolean
}

interface Edge {
  a: number
  b: number
}

// Deterministic pseudo-random generator so the polygon constellation is stable & balanced
function seededRandom(seed: number) {
  let s = seed
  return () => {
    s = (s * 16807) % 2147483647
    return (s - 1) / 2147483646
  }
}

function buildConstellation(count: number): { nodes: StarNode[]; edges: Edge[] } {
  const rand = seededRandom(2012)
  const nodes: StarNode[] = []

  // Stratified jittered grid so points cover the viewport evenly like a Delaunay mesh
  const cols = Math.round(Math.sqrt(count * 1.45))
  const rows = Math.ceil(count / cols)
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      if (nodes.length >= count) break
      const nx = Math.max(0.02, Math.min(0.98, (c + 0.15 + rand() * 0.7) / cols))
      const ny = Math.max(0.02, Math.min(0.98, (r + 0.15 + rand() * 0.7) / rows))
      nodes.push({
        nx,
        ny,
        r: rand() > 0.76 ? 2.2 : 1.35,
        phase: rand() * Math.PI * 2,
        isPrimary: rand() > 0.78,
      })
    }
  }

  // Connect each node to its 2–3 nearest neighbors within threshold to form clean polygon triangulation
  const edges: Edge[] = []
  const seen = new Set<string>()
  for (let i = 0; i < nodes.length; i++) {
    const dists: Array<{ j: number; d: number }> = []
    for (let j = 0; j < nodes.length; j++) {
      if (i === j) continue
      const dx = (nodes[i].nx - nodes[j].nx) * 1.45
      const dy = nodes[i].ny - nodes[j].ny
      const d = Math.hypot(dx, dy)
      if (d < 0.24) dists.push({ j, d })
    }
    dists.sort((a, b) => a.d - b.d)
    for (const n of dists.slice(0, 3)) {
      const a = Math.min(i, n.j)
      const b = Math.max(i, n.j)
      const key = `${a}-${b}`
      if (!seen.has(key)) {
        seen.add(key)
        edges.push({ a, b })
      }
    }
  }

  return { nodes, edges }
}

const CONSTELLATION = buildConstellation(68)

/**
 * Scroll-Aware Polygon Mesh & Constellation Background.
 * - At top of page (scroll 0%), only upper ~18% of nodes are softly lit; lower screen stays dormant.
 * - As the user scrolls down (0% -> 100%), an activation horizon sweeps downward, illuminating
 *   nodes and drawing polygon constellation edges progressively until 100% is lit at the footer.
 * - Subtle opacity so foreground typography remains 100% legible across all sections.
 */
export function ScrollConstellation({ dark }: { dark: boolean }) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null)
  const darkRef = useRef(dark)
  darkRef.current = dark

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    let width = window.innerWidth
    let height = window.innerHeight
    let scrollPct = 0
    let smoothPct = 0
    let pointerX = -999
    let pointerY = -999
    let rafId = 0

    const resize = () => {
      width = window.innerWidth
      height = window.innerHeight
      const dpr = Math.min(window.devicePixelRatio || 1, 2)
      canvas.width = width * dpr
      canvas.height = height * dpr
      canvas.style.width = `${width}px`
      canvas.style.height = `${height}px`
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    }

    const computeScroll = () => {
      const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight)
      scrollPct = Math.max(0, Math.min(1, window.scrollY / maxScroll))
    }

    const draw = () => {
      // Smoothly ease scroll horizon
      smoothPct += (scrollPct - smoothPct) * (prefersReduced ? 1 : 0.12)
      ctx.clearRect(0, 0, width, height)

      // Activation horizon starts at 18% of viewport height at scroll=0, sweeps to 112% at scroll=100%
      const horizonY = 0.18 + smoothPct * 0.94
      const isDark = darkRef.current

      // Subtle base & lit colors that never overpower foreground text
      const lineBase = isDark ? 'rgba(180, 198, 255,' : 'rgba(17, 17, 16,'
      const accentRgb = isDark ? 'rgba(92, 150, 255,' : 'rgba(0, 68, 255,'

      const getActivation = (ny: number) => {
        const diff = horizonY - ny
        if (diff <= -0.08) return 0
        if (diff >= 0.16) return 1
        return (diff + 0.08) / 0.24
      }

      // 1. Draw polygon constellation edges
      ctx.lineWidth = 0.85
      for (const edge of CONSTELLATION.edges) {
        const na = CONSTELLATION.nodes[edge.a]
        const nb = CONSTELLATION.nodes[edge.b]
        const act = Math.min(getActivation(na.ny), getActivation(nb.ny))
        if (act <= 0.01) continue

        const ax = na.nx * width
        const ay = na.ny * height
        const bx = nb.nx * width
        const by = nb.ny * height

        // Subtle pointer proximity highlight
        const mx = (ax + bx) * 0.5
        const my = (ay + by) * 0.5
        const pDist = Math.hypot(mx - pointerX, my - pointerY)
        const nearBoost = pDist < 150 ? (1 - pDist / 150) * 0.22 : 0

        const alpha = act * (isDark ? 0.14 : 0.09) + nearBoost * act
        ctx.strokeStyle = nearBoost > 0.04 ? `${accentRgb}${alpha.toFixed(3)})` : `${lineBase}${alpha.toFixed(3)})`
        ctx.beginPath()
        ctx.moveTo(ax, ay)
        ctx.lineTo(bx, by)
        ctx.stroke()
      }

      // 2. Draw constellation nodes
      for (const n of CONSTELLATION.nodes) {
        const act = getActivation(n.ny)
        const x = n.nx * width
        const y = n.ny * height
        const pDist = Math.hypot(x - pointerX, y - pointerY)
        const nearBoost = pDist < 140 ? (1 - pDist / 140) * 0.35 : 0

        // Unlit bottom nodes remain barely perceptible dormant dots (0.04), lighting up smoothly on scroll
        const baseAlpha = isDark ? 0.035 : 0.025
        const litAlpha = isDark
          ? n.isPrimary
            ? 0.42
            : 0.24
          : n.isPrimary
            ? 0.28
            : 0.16
        const alpha = baseAlpha + act * (litAlpha - baseAlpha) + nearBoost * act

        ctx.fillStyle =
          (n.isPrimary && act > 0.5) || nearBoost > 0.05
            ? `${accentRgb}${Math.min(0.7, alpha).toFixed(3)})`
            : `${lineBase}${Math.min(0.6, alpha).toFixed(3)})`

        ctx.beginPath()
        ctx.arc(x, y, n.r + act * 0.5 + nearBoost * 1.4, 0, Math.PI * 2)
        ctx.fill()
      }

      if (Math.abs(scrollPct - smoothPct) > 0.001) {
        rafId = requestAnimationFrame(draw)
      } else {
        rafId = 0
      }
    }

    const schedule = () => {
      if (!rafId) {
        rafId = requestAnimationFrame(draw)
      }
    }

    const onScroll = () => {
      computeScroll()
      schedule()
    }

    const onMove = (e: PointerEvent) => {
      pointerX = e.clientX
      pointerY = e.clientY
      schedule()
    }

    const onResize = () => {
      resize()
      computeScroll()
      schedule()
    }

    resize()
    computeScroll()
    schedule()

    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('pointermove', onMove, { passive: true })
    window.addEventListener('resize', onResize, { passive: true })
    return () => {
      cancelAnimationFrame(rafId)
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('pointermove', onMove)
      window.removeEventListener('resize', onResize)
    }
  }, [dark])

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="fixed inset-0 z-[15] pointer-events-none select-none"
    />
  )
}
