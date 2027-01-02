import { sections, type SectionId } from '../data/sections'

export function SectionNav({ active, variant }: { active: SectionId; variant: 'rail' | 'tabs' }) {
  return (
    <nav className={variant === 'rail' ? 'section-rail glass' : 'tabbar glass'} aria-label="Sections">
      {sections.map((s) => (
        <a key={s.id} href={`#${s.id}`} className={active === s.id ? 'is-on' : ''} aria-current={active === s.id ? 'page' : undefined}>
          {variant === 'rail' ? s.label : s.shortLabel}
        </a>
      ))}
    </nav>
  )
}
