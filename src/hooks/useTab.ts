import { useSyncExternalStore } from 'react'
import { flushSync } from 'react-dom'
import { steps } from '../data/sections'

/** The open tab lives in the address (#projects/orbit), so links and the back button work. */
function read() {
  const [section = '', part = ''] = location.hash.slice(1).split('/')
  // Orbit was called Relay before, and old links still say so
  return { section, part: part === 'relay' ? 'orbit' : part }
}
type Tab = ReturnType<typeof read>

let tab = read()
let leaving = false
const listeners = new Set<() => void>()

/** Where a tab is in the order of the Next button. */
export function stepOf({ section, part }: Tab) {
  const exact = steps.findIndex((s) => s.path === `${section}/${part}`)
  return Math.max(0, exact >= 0 ? exact : steps.findIndex((s) => s.path.split('/')[0] === section))
}

/** What slides: only the project below the project tabs, or the whole page. */
export function slider(from: number, to: number) {
  const inside = [from, to].every((i) => steps[i]?.path.startsWith('projects/'))
  return document.querySelector<HTMLElement>(inside ? '.profile-section > .page' : '.profile-card > .page')
}

async function change() {
  // A second click while the page leaves: it simply goes to the newest place
  if (leaving) return
  const from = stepOf(tab)
  const to = stepOf(read())
  const way = Math.sign(to - from)
  const old = slider(from, to)
  const calm = !way || matchMedia('(prefers-reduced-motion: reduce)').matches
  if (old && !calm) {
    leaving = true
    const { translate, opacity } = getComputedStyle(old)
    const x = translate === 'none' ? 0 : parseFloat(translate)
    const out = old.animate([{ translate: `${x}px 0`, opacity }, { translate: `${x - way * 70}px 0`, opacity: 0 }], { duration: 150, easing: 'ease-in', fill: 'forwards' })
    await out.finished.catch(() => {})
    leaving = false
  }
  tab = read()
  flushSync(() => listeners.forEach((f) => f()))
  old?.getAnimations().forEach((a) => a.cancel())
  old?.removeAttribute('style')
  if (calm) return
  // The parts of the new page follow each other in
  const page = slider(from, stepOf(tab))
  const root = page?.querySelector(':scope > .profile-section') ?? page
  for (const [i, part] of [...(root?.children ?? [])].entries()) {
    part.animate([{ translate: `${way * 90}px 0`, opacity: 0 }, { translate: '0 0', opacity: 1 }], { duration: 520, delay: Math.min(i, 7) * 40, easing: 'cubic-bezier(.16, 1, .3, 1)', fill: 'backwards' })
  }
}
addEventListener('hashchange', change)

function subscribe(f: () => void) {
  listeners.add(f)
  return () => listeners.delete(f)
}

export function useTab() {
  return useSyncExternalStore(subscribe, () => tab)
}
