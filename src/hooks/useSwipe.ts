import { useEffect, type RefObject } from 'react'
import { steps } from '../data/sections'
import { slider, stepOf, useTab } from './useTab'

/** True when the finger is on something that uses sideways movement itself. */
function busy(from: Element, until: Element) {
  if (from.closest('.hardware-frame, [role=dialog], dialog, input, textarea')) return true
  for (let e: Element | null = from; e && e !== until; e = e.parentElement) {
    if (e.scrollWidth > e.clientWidth + 1 && /auto|scroll/.test(getComputedStyle(e).overflowX)) return true
  }
  return false
}

/** Swipe left or right on a phone to go to the next or previous page. The page follows the finger. */
export function useSwipe(ref: RefObject<HTMLElement | null>) {
  const tab = useTab()
  useEffect(() => {
    const el = ref.current
    if (!el) return
    const here = stepOf(tab)
    const calm = matchMedia('(prefers-reduced-motion: reduce)').matches
    let start: { id: number; x: number; y: number; t: number } | null = null
    let moved: HTMLElement | null = null
    const back = () => {
      if (moved && !calm) moved.animate([{ translate: moved.style.translate, opacity: moved.style.opacity }, { translate: '0 0', opacity: 1 }], { duration: 300, easing: 'cubic-bezier(.16, 1, .3, 1)' })
      moved?.removeAttribute('style')
      moved = start = null
    }
    const down = (e: PointerEvent) => {
      if (e.pointerType !== 'touch') return
      if (start) return back()
      if (!busy(e.target as Element, el)) start = { id: e.pointerId, x: e.clientX, y: e.clientY, t: e.timeStamp }
    }
    const move = (e: PointerEvent) => {
      if (!start || e.pointerId !== start.id) return
      const dx = e.clientX - start.x
      const dy = e.clientY - start.y
      if (!moved) {
        if (Math.hypot(dx, dy) < 12) return
        if (Math.abs(dx) < Math.abs(dy) * 1.4) {
          start = null
          return
        }
      }
      const to = here - Math.sign(dx)
      const page = slider(here, to)
      if (page !== moved) moved?.removeAttribute('style')
      moved = page
      if (!moved || calm) return
      moved.style.translate = `${dx * (steps[to] ? 0.7 : 0.15)}px 0`
      moved.style.opacity = String(1 - Math.min(0.6, Math.abs(dx) / 500))
    }
    const up = (e: PointerEvent) => {
      if (!start || e.pointerId !== start.id) return
      const dx = e.clientX - start.x
      const quick = Math.abs(dx) / Math.max(1, e.timeStamp - start.t) > 0.45
      const to = steps[here - Math.sign(dx)]
      if (moved && to && e.type === 'pointerup' && (Math.abs(dx) > 90 || (quick && Math.abs(dx) > 35))) {
        moved = start = null
        location.hash = to.path
      } else back()
    }
    el.addEventListener('pointerdown', down)
    addEventListener('pointermove', move)
    addEventListener('pointerup', up)
    addEventListener('pointercancel', up)
    return () => {
      el.removeEventListener('pointerdown', down)
      removeEventListener('pointermove', move)
      removeEventListener('pointerup', up)
      removeEventListener('pointercancel', up)
    }
  }, [ref, tab])
}
