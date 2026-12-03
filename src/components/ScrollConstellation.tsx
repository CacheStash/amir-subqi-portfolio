import { useEffect, useRef } from 'react'

interface WorldNode {
  nx: number      // -0.14 .. 1.14 (bleeds organically beyond left/right screen edges)
  ny: number      // 0 .. 1 across full document height
  r: number
  parallax: number // 0.55 (deep sky) or 0.85 (near mesh) for 3D depth
  phase: number
  isPrimary: boolean
}

interface Edge {
  a: number
  b: number
}

function seededRandom(seed: number) {
  let s = seed
  return () => {
    s = (s * 16807) % 2147483647
    return (s - 1) / 2147483646
  }
}

function buildWorldConstellation(count: number): { nodes: WorldNode[]; edges: Edge[] } {
  const rand = seededRandom(4096)
  const nodes: WorldNode[] = []

  // Bleed horizontally (-0.14..1.14) and span the entire vertical document (-0.02..1.03)
  const cols = 7
  const rows = Math.ceil(count / cols)
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      if (nodes.length >= count) break
      const nx = -0.14 + ((c + 0.1 + rand() * 0.8) / cols) * 1.28
      const ny = -0.02 + ((r + 0.1 + rand() * 0.8) / rows) * 1.05
      const isNear = rand() > 0.42
      nodes.push({
        nx,
        ny,
        r: rand() > 0.78 ? 2.3 : 1.35,
        parallax: isNear ? 0.84 : 0.54,
        phase: rand() * Math.PI * 2,
        isPrimary: rand() > 0.76,
      })
    }
  }

  // Connect nearby nodes within the same depth plane to form overlapping organic polygons
  const edges: Edge[] = []
  const seen = new Set<string>()
  for (let i = 0; i < nodes.length; i++) {
    const dists: Array<{ j: number; d: number }> = []
    for (let j = 0; j < nodes.length; j++) {
      if (i === j) continue
      if (Math.abs(nodes[i].parallax - nodes[j].parallax) > 0.1) continue
      const dx = nodes[i].nx - nodes[j].nx
      const dy = (nodes[i].ny - nodes[j].ny) * 5.2 // scale vertical aspect for tall landing page
      const d = Math.hypot(dx, dy)
      if (d < 0.34) dists.push({ j, d })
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

const WORLD_CONSTELLATION = buildWorldConstellation(210)

/**
 * Full-Page World-Space Scroll-Aware Constellation Mesh.
 * - Spans the ENTIRE document height and bleeds past left/right viewport edges (no rigid box).
 * - Two parallax depth layers (0.54x & 0.84x) create genuine 3D spatial depth while scrolling.
 * - An illumination wave sweeps downward with scroll progress, lighting up stars & polygons
 *   progressively until 100% is illuminated at the bottom of the page.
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
    let vw = window.innerWidth
    let vh = window.innerHeight
    let docH = Math.max(vh * 2, document.documentElement.scrollHeight)
    let targetScrollY = window.scrollY
    let smoothScrollY = window.scrollY
    let pointerX = -999
    let pointerY = -999
    let rafId = 0

    const resize = () => {
      vw = window.innerWidth
      vh = window.innerHeight
      docH = Math.max(vh * 2, document.documentElement.scrollHeight)
      const dpr = Math.min(window.devicePixelRatio || 1, 2)
      canvas.width = vw * dpr
      canvas.height = vh * dpr
      canvas.style.width = `${vw}px`
      canvas.style.height = `${vh}px`
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    }

    const draw = (now: number) => {
      smoothScrollY += (targetScrollY - smoothScrollY) * (prefersReduced ? 1 : 0.14)
      ctx.clearRect(0, 0, vw, vh)

      const maxScroll = Math.max(1, docH - vh)
      const scrollPct = Math.max(0, Math.min(1, smoothScrollY / maxScroll))
      // Activation wave sweeps from upper-third of viewport at top -> full bottom at scroll=100%
      const revealScreenY = vh * (0.28 + scrollPct * 0.92)
      const t = prefersReduced ? 0 : now * 0.00045
      const isDark = darkRef.current

      const lineBase = isDark ? 'rgba(185, 204, 255,' : 'rgba(17, 17, 16,'
      const accentRgb = isDark ? 'rgba(92, 150, 255,' : 'rgba(0, 68, 255,'

      // Precompute screen positions with parallax + gentle organic float
      const coords = WORLD_CONSTELLATION.nodes.map((n) => {
        const worldSpan = docH * n.parallax + vh * (1 - n.parallax)
        const baseY = n.ny * worldSpan - smoothScrollY * n.parallax
        const driftX = prefersReduced ? 0 : Math.sin(t + n.phase) * 9
        const driftY = prefersReduced ? 0 : Math.cos(t * 0.85 + n.phase) * 7
        const x = n.nx * vw + driftX
        const y = baseY + driftY

        // Activation 0..1 based on whether this star is above the sweeping scroll horizon
        const diff = revealScreenY - y
        const act = diff <= -90 ? 0 : diff >= 170 ? 1 : (diff + 90) / 260
        return { x, y, act }
      })

      // 1. Draw visible overlapping polygon edges
      ctx.lineWidth = 0.85
      for (const edge of WORLD_CONSTELLATION.edges) {
        const a = coords[edge.a]
        const b = coords[edge.b]
        // Off-screen culling
        if ((a.y < -120 && b.y < -120) || (a.y > vh + 120 && b.y > vh + 120)) continue
        const act = Math.min(a.act, b.act)
        if (act <= 0.01) continue

        const mx = (a.x + b.x) * 0.5
        const my = (a.y + b.y) * 0.5
        const pDist = Math.hypot(mx - pointerX, my - pointerY)
        const nearBoost = pDist < 170 ? (1 - pDist / 170) * 0.2 : 0

        const depthScale = WORLD_CONSTELLATION.nodes[edge.a].parallax > 0.7 ? 1 : 0.6
        const alpha = (act * (isDark ? 0.14 : 0.09) + nearBoost * act) * depthScale
        ctx.strokeStyle =
          nearBoost > 0.04 ? `${accentRgb}${alpha.toFixed(3)})` : `${lineBase}${alpha.toFixed(3)})`
        ctx.beginPath()
        ctx.moveTo(a.x, a.y)
        ctx.lineTo(b.x, b.y)
        ctx.stroke()
      }

      // 2. Draw visible star nodes
      for (let i = 0; i < WORLD_CONSTELLATION.nodes.length; i++) {
        const n = WORLD_CONSTELLATION.nodes[i]
        const c = coords[i]
        if (c.y < -40 || c.y > vh + 40) continue

        const pDist = Math.hypot(c.x - pointerX, c.y - pointerY)
        const nearBoost = pDist < 160 ? (1 - pDist / 160) * 0.34 : 0
        const baseAlpha = isDark ? 0.03 : 0.02
        const litAlpha = isDark ? (n.isPrimary ? 0.42 : 0.24) : n.isPrimary ? 0.28 : 0.16
        const depthScale = n.parallax > 0.7 ? 1 : 0.65
        const alpha = (baseAlpha + c.act * (litAlpha - baseAlpha) + nearBoost * c.act) * depthScale

        ctx.fillStyle =
          (n.isPrimary && c.act > 0.45) || nearBoost > 0.05
            ? `${accentRgb}${Math.min(0.68, alpha).toFixed(3)})`
            : `${lineBase}${Math.min(0.55, alpha).toFixed(3)})`

        ctx.beginPath()
        ctx.arc(c.x, c.y, (n.r + c.act * 0.5 + nearBoost * 1.3) * depthScale, 0, Math.PI * 2)
        ctx.fill()
      }

      if (!prefersReduced) {
        rafId = requestAnimationFrame(draw)
      }
    }

    const onScroll = () => {
      targetScrollY = window.scrollY
      docH = Math.max(vh * 2, document.documentElement.scrollHeight)
      if (prefersReduced) draw(performance.now())
    }

    const onMove = (e: PointerEvent) => {
      pointerX = e.clientX
      pointerY = e.clientY
    }

    resize()
    rafId = requestAnimationFrame(draw)

    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('pointermove', onMove, { passive: true })
    window.addEventListener('resize', resize, { passive: true })
    return () => {
      cancelAnimationFrame(rafId)
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('pointermove', onMove)
      window.removeEventListener('resize', resize)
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
