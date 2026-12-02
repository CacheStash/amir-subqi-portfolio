import { useEffect, useRef } from 'react'

interface GridTile {
  x: number
  y: number
  alpha: number
  vy: number
  offsetY: number
  accent: boolean
}

/**
 * Dynamic Cursor-Reactive Grid Trail + Directional Velocity Ripples + Custom Ring Cursor.
 * - Snaps pointer movement to a crisp 36px Swiss grid
 * - Detects vertical cursor velocity (moving UP lifts tiles upward, moving DOWN drops them downward)
 * - Auto-sleeps requestAnimationFrame when idle (0% CPU at rest)
 */
export function DynamicCursorField() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null)
  const ringRef = useRef<HTMLDivElement | null>(null)

  useEffect(() => {
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const finePointer = window.matchMedia('(pointer: fine)').matches
    if (prefersReduced || !finePointer) return

    const canvas = canvasRef.current
    const ring = ringRef.current
    if (!canvas || !ring) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    const CELL = 36
    const tiles = new Map<string, GridTile>()
    let rafId = 0
    let running = false

    let prevX = -999
    let prevY = -999
    let targetX = -100
    let targetY = -100
    let ringX = -100
    let ringY = -100
    let ringHover = false
    let visible = false

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2)
      canvas.width = window.innerWidth * dpr
      canvas.height = window.innerHeight * dpr
      canvas.style.width = `${window.innerWidth}px`
      canvas.style.height = `${window.innerHeight}px`
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    }

    const render = () => {
      ctx.clearRect(0, 0, window.innerWidth, window.innerHeight)

      // Smoothly interpolate custom ring cursor
      ringX += (targetX - ringX) * 0.22
      ringY += (targetY - ringY) * 0.22
      const scale = ringHover ? 2.1 : 1
      ring.style.opacity = visible ? '1' : '0'
      ring.style.transform = `translate3d(${ringX}px, ${ringY}px, 0) translate(-50%, -50%) scale(${scale})`

      // Animate directional grid tiles
      tiles.forEach((tile, key) => {
        tile.alpha -= 0.036
        tile.offsetY += tile.vy
        tile.vy *= 0.88

        if (tile.alpha <= 0.01) {
          tiles.delete(key)
          return
        }

        const size = CELL - 4
        const drawY = tile.y + tile.offsetY
        ctx.save()
        ctx.globalAlpha = tile.alpha * (tile.accent ? 0.34 : 0.14)
        ctx.fillStyle = tile.accent ? '#0044ff' : '#8a877e'
        ctx.fillRect(tile.x + 2, drawY + 2, size, size)

        // Crisp inner corner registration tick on accent tiles
        if (tile.accent) {
          ctx.globalAlpha = tile.alpha * 0.6
          ctx.strokeStyle = '#4d88ff'
          ctx.lineWidth = 1
          ctx.strokeRect(tile.x + 2.5, drawY + 2.5, size - 1, size - 1)
        }
        ctx.restore()
      })

      const ringSettled = Math.hypot(targetX - ringX, targetY - ringY) < 0.25
      if (tiles.size > 0 || !ringSettled) {
        rafId = requestAnimationFrame(render)
      } else {
        running = false
      }
    }

    const wake = () => {
      if (!running) {
        running = true
        rafId = requestAnimationFrame(render)
      }
    }

    const onMove = (e: PointerEvent) => {
      visible = true
      targetX = e.clientX
      targetY = e.clientY

      const dy = prevY === -999 ? 0 : e.clientY - prevY
      const dx = prevX === -999 ? 0 : e.clientX - prevX
      prevX = e.clientX
      prevY = e.clientY

      // Detect hover over interactive elements
      const el = e.target as HTMLElement | null
      ringHover = Boolean(el?.closest('a, button, input, [role="button"], [role="slider"]'))

      // Spawn directional grid tile (vertical velocity pushes tile up/down dynamically)
      const gx = Math.floor(e.clientX / CELL)
      const gy = Math.floor(e.clientY / CELL)
      const key = `${gx},${gy}`
      const speed = Math.hypot(dx, dy)
      const dirY = Math.max(-2.6, Math.min(2.6, dy * 0.14))

      tiles.set(key, {
        x: gx * CELL,
        y: gy * CELL,
        alpha: Math.min(1, 0.72 + speed * 0.01),
        vy: dirY,
        offsetY: 0,
        accent: Math.random() > 0.58 || speed > 28,
      })

      wake()
    }

    const onLeave = () => {
      visible = false
      wake()
    }

    resize()
    window.addEventListener('resize', resize, { passive: true })
    window.addEventListener('pointermove', onMove, { passive: true })
    document.addEventListener('pointerleave', onLeave)
    return () => {
      cancelAnimationFrame(rafId)
      window.removeEventListener('resize', resize)
      window.removeEventListener('pointermove', onMove)
      document.removeEventListener('pointerleave', onLeave)
    }
  }, [])

  return (
    <>
      <canvas
        ref={canvasRef}
        aria-hidden="true"
        className="fixed inset-0 z-[45] pointer-events-none hidden md:block"
      />
      <div
        ref={ringRef}
        aria-hidden="true"
        className="fixed top-0 left-0 z-[90] w-4 h-4 rounded-full border border-white bg-white/90 mix-blend-difference pointer-events-none opacity-0 transition-[opacity] duration-150 hidden md:block will-change-transform"
      />
    </>
  )
}
