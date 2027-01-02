import { useEffect, useRef } from 'react'

/**
 * Speckled graphite with the height lines of a map on top. The land changes slowly as you scroll and rises under the
 * pointer. It draws only when one of those changes, never in an endless loop.
 */

const LEVELS = 11

/** A fixed random value from 0 to 1 for each point. */
function dot(x: number, y: number, z: number) {
  let h = Math.imul(x, 374761393) + Math.imul(y, 668265263) + Math.imul(z, 1274126177)
  h = Math.imul(h ^ (h >>> 13), 1274126177)
  return ((h ^ (h >>> 16)) >>> 0) / 4294967295
}

/** Smooth hills, 0 to 1. */
function land(x: number, y: number, z: number) {
  const [xi, yi, zi] = [Math.floor(x), Math.floor(y), Math.floor(z)]
  const ease = (t: number) => t * t * t * (t * (t * 6 - 15) + 10)
  const [u, v, w] = [ease(x - xi), ease(y - yi), ease(z - zi)]
  const side = (k: number) => {
    const a = dot(xi, yi, k) * (1 - u) + dot(xi + 1, yi, k) * u
    const b = dot(xi, yi + 1, k) * (1 - u) + dot(xi + 1, yi + 1, k) * u
    return a * (1 - v) + b * v
  }
  return side(zi) * (1 - w) + side(zi + 1) * w
}

export function Wallpaper() {
  const ref = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const canvas = ref.current
    const ctx = canvas?.getContext('2d')
    if (!canvas || !ctx) return
    const calm = matchMedia('(prefers-reduced-motion: reduce)')
    let frame = 0
    let vw = 0
    let vh = 0
    let cell = 12
    // Another tab is another piece of land
    let place = 0
    let shown = 0
    // Where the pointer is, and where the rise under it is on its way there
    const aim = { x: 0, y: 0, on: 0 }
    const rise = { x: 0, y: 0, on: 0 }

    function size() {
      if (!canvas || !ctx) return
      const dpr = Math.min(devicePixelRatio || 1, 2)
      vw = innerWidth
      vh = innerHeight
      cell = Math.max(12, Math.sqrt((vw * vh) / 9000))
      canvas.width = Math.round(vw * dpr)
      canvas.height = Math.round(vh * dpr)
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      ask()
    }

    function draw() {
      frame = 0
      if (!ctx) return
      const k = calm.matches ? 1 : 0.16
      rise.x += (aim.x - rise.x) * k
      rise.y += (aim.y - rise.y) * k
      rise.on += (aim.on - rise.on) * k
      const cols = Math.ceil(vw / cell) + 1
      const rows = Math.ceil(vh / cell) + 1
      shown += (place - shown) * (calm.matches ? 1 : 0.07)
      const z = calm.matches ? place : shown + scrollY / 2600
      const height = new Float32Array(cols * rows)
      for (let j = 0; j < rows; j++) {
        for (let i = 0; i < cols; i++) {
          const x = i * cell
          const y = j * cell
          const d = ((x - rise.x) ** 2 + (y - rise.y) ** 2) / 26000
          height[j * cols + i] =
            land(x / 330, y / 330, z) * 0.8 + land(x / 120 + 40, y / 120, z + 9) * 0.2 + (d < 6 ? Math.exp(-d) * 0.3 * rise.on : 0)
        }
      }
      ctx.clearRect(0, 0, vw, vh)
      const light = ctx.createRadialGradient(rise.x, rise.y, 0, rise.x, rise.y, 340)
      light.addColorStop(0, `rgb(86 196 250 / ${0.34 + 0.56 * rise.on})`)
      light.addColorStop(1, 'rgb(120 152 184 / 0.34)')
      ctx.strokeStyle = light
      for (let l = 1; l <= LEVELS; l++) {
        const level = 0.12 + (l / (LEVELS + 1)) * 0.85
        ctx.lineWidth = l % 4 ? 1 : 1.9
        ctx.beginPath()
        for (let j = 0; j < rows - 1; j++) {
          for (let i = 0; i < cols - 1; i++) {
            const o = j * cols + i
            const [a, b, c, d] = [height[o], height[o + 1], height[o + cols + 1], height[o + cols]]
            const sides = (a > level ? 1 : 0) | (b > level ? 2 : 0) | (c > level ? 4 : 0) | (d > level ? 8 : 0)
            if (sides === 0 || sides === 15) continue
            const x = i * cell
            const y = j * cell
            const p: number[] = []
            if (a > level !== b > level) p.push(x + (cell * (level - a)) / (b - a), y)
            if (b > level !== c > level) p.push(x + cell, y + (cell * (level - b)) / (c - b))
            if (c > level !== d > level) p.push(x + (cell * (level - d)) / (c - d), y + cell)
            if (d > level !== a > level) p.push(x, y + (cell * (level - a)) / (d - a))
            for (let q = 0; q + 3 < p.length; q += 4) {
              ctx.moveTo(p[q], p[q + 1])
              ctx.lineTo(p[q + 2], p[q + 3])
            }
          }
        }
        ctx.stroke()
      }
      if (Math.abs(aim.x - rise.x) + Math.abs(aim.y - rise.y) > 1 || Math.abs(aim.on - rise.on) > 0.01 || Math.abs(place - shown) > 0.002) ask()
    }

    function ask() {
      if (!frame) frame = requestAnimationFrame(draw)
    }
    function move(e: PointerEvent) {
      if (calm.matches || e.pointerType === 'touch') return
      if (rise.on < 0.02) {
        rise.x = e.clientX
        rise.y = e.clientY
      }
      aim.x = e.clientX
      aim.y = e.clientY
      aim.on = 1
      ask()
    }
    function leave() {
      aim.on = 0
      ask()
    }

    function travel() {
      place += 0.45
      ask()
    }

    size()
    addEventListener('hashchange', travel)
    addEventListener('resize', size)
    addEventListener('scroll', ask, { passive: true })
    addEventListener('pointermove', move, { passive: true })
    document.documentElement.addEventListener('pointerleave', leave)
    return () => {
      cancelAnimationFrame(frame)
      removeEventListener('hashchange', travel)
      removeEventListener('resize', size)
      removeEventListener('scroll', ask)
      removeEventListener('pointermove', move)
      document.documentElement.removeEventListener('pointerleave', leave)
    }
  }, [])

  return (
    <div className="wallpaper" aria-hidden="true">
      <canvas ref={ref} />
    </div>
  )
}
