import { useEffect, useState } from 'react'
import { sections, type SectionId } from '../data/sections'

function sectionOffset() {
  const topbar = Number.parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--topbar')) || 52
  return topbar + 28
}

function readActiveSection(): SectionId {
  const offset = sectionOffset()
  let current: SectionId = sections[0].id
  for (const section of sections) {
    const node = document.getElementById(section.id)
    if (!node) continue
    if (node.getBoundingClientRect().top - offset <= 8) current = section.id
  }
  return current
}

export function useActiveSection() {
  const [active, setActive] = useState<SectionId>('about')

  useEffect(() => {
    const update = () => setActive(readActiveSection())
    update()
    window.addEventListener('scroll', update, { passive: true })
    window.addEventListener('resize', update)
    return () => {
      window.removeEventListener('scroll', update)
      window.removeEventListener('resize', update)
    }
  }, [])

  return { active, setActive }
}

export function scrollToSection(id: SectionId) {
  document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' })
  history.replaceState(null, '', `#${id}`)
}
