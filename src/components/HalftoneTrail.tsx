import { useEffect, useRef } from 'react'

interface TrailCell {
  cx: number
  cy: number
  alpha: number
  isAccent: boolean
  isSquare: boolean
}

/**
 * Printmaker's Halftone & Bezier-Node Cursor Trail.
 * Original type-foundry twist on grid-snapped cursor trails:
 * snaps pointer motion to a 32px drafting grid, drawing fading halftone dots
 * and occasional Cobalt Bezier anchor squares. Auto-sleeps rAF when idle (0% CPU).
 */
export function HalftoneTrail() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null)

  useEffect(() => {
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const finePointer = window.matchMedia('(pointer: fine)').matches
    if (prefersReduced || !finePointer) return

    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    const CELL = 32
    const cells = new Map<string, TrailCell>()
    let rafId = 0
    let running = false
    let lastKey = ''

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

      cells.forEach((cell, key) => {
        cell.alpha -= 0.032
        if (cell.alpha <= 0.01) {
          cells.delete(key)
          return
        }

        const r = Math.max(1.5, cell.alpha * 7.5)
        ctx.save()
        ctx.globalAlpha = cell.alpha * (cell.isAccent ? 0.55 : 0.28)
        if (cell.isSquare) {
          ctx.strokeStyle = '#0044ff'
          ctx.lineWidth = 1.4
          const s = r * 1.65
          ctx.strokeRect(cell.cx - s / 2, cell.cy - s / 2, s, s)
        } else {
          ctx.fillStyle = cell.isAccent ? '#0044ff' : '#8a877e'
          ctx.beginPath()
          ctx.arc(cell.cx, cell.cy, r, 0, Math.PI * 2)
          ctx.fill()
        }
        ctx.restore()
      })

      if (cells.size > 0) {
        rafId = requestAnimationFrame(render)
      } else {
        running = false
      }
    }

    const onMove = (e: PointerEvent) => {
      const gx = Math.floor(e.clientX / CELL)
      const gy = Math.floor(e.clientY / CELL)
      const key = `${gx},${gy}`
      if (key === lastKey) return
      lastKey = key

      const roll = Math.random()
      cells.set(key, {
        cx: gx * CELL + CELL / 2,
        cy: gy * CELL + CELL / 2,
        alpha: 0.9,
        isAccent: roll > 0.62,
        isSquare: roll > 0.84,
      })

      if (!running) {
        running = true
        rafId = requestAnimationFrame(render)
      }
    }

    resize()
    window.addEventListener('resize', resize, { passive: true })
    window.addEventListener('pointermove', onMove, { passive: true })
    return () => {
      cancelAnimationFrame(rafId)
      window.removeEventListener('resize', resize)
      window.removeEventListener('pointermove', onMove)
    }
  }, [])

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="fixed inset-0 z-[45] pointer-events-none hidden md:block"
    />
  )
}
