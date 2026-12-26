import { sections, type SectionId } from '../data/sections'
import { scrollToSection } from '../hooks/useActiveSection'

type SectionNavProps = {
  active: SectionId
  variant: 'rail' | 'tabs'
  onSelect: (id: SectionId) => void
}

export function SectionNav({ active, variant, onSelect }: SectionNavProps) {
  return (
    <nav className={variant === 'rail' ? 'section-rail glass' : 'tabbar glass'} aria-label="Sections">
      {sections.map((section) => (
        <button
          key={section.id}
          type="button"
          className={active === section.id ? 'is-on' : ''}
          onClick={() => {
            onSelect(section.id)
            scrollToSection(section.id)
          }}
          aria-current={active === section.id ? 'true' : undefined}
        >
          {variant === 'rail' ? section.label : section.shortLabel}
        </button>
      ))}
    </nav>
  )
}
