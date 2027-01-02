import { useLayoutEffect, useRef, type ReactElement } from 'react'
import { PageSteps } from './components/PageSteps'
import { SectionNav } from './components/SectionNav'
import { TopBar } from './components/TopBar'
import { profile } from './data/profile'
import { sections, steps, type SectionId } from './data/sections'
import { useIsMobile } from './hooks/useIsMobile'
import { useSwipe } from './hooks/useSwipe'
import { stepOf, useTab } from './hooks/useTab'
import { AboutSection } from './sections/AboutSection'
import { CertsSection } from './sections/CertsSection'
import { ContactSection } from './sections/ContactSection'
import { EventsSection } from './sections/EventsSection'
import { GoalsSection } from './sections/GoalsSection'
import { ProjectsSection } from './sections/ProjectsSection'
import { RolesSection } from './sections/RolesSection'

const pages: Record<SectionId, () => ReactElement> = {
  about: AboutSection,
  projects: ProjectsSection,
  roles: RolesSection,
  goals: GoalsSection,
  certs: CertsSection,
  events: EventsSection,
  contact: ContactSection,
}

export function ProfilePage() {
  const mobile = useIsMobile()
  const { section, part } = useTab()
  const card = useRef<HTMLElement>(null)
  useSwipe(card)
  const active = sections.find((s) => s.id === section)?.id ?? 'about'
  const Page = pages[active]

  useLayoutEffect(() => {
    scrollTo({ top: 0, behavior: 'instant' })
    document.title = active === 'about' ? profile.name : `${steps[stepOf({ section: active, part })].name} | ${profile.name}`
  }, [active, part])

  return (
    <div className="profile-page">
      <TopBar />
      <div className="profile-layout">
        {mobile ? null : <SectionNav active={active} variant="rail" />}
        <main className="profile-card glass" ref={card}>
          <div className="page" key={active}>
            <Page />
          </div>
          <PageSteps />
        </main>
      </div>
      {mobile ? <SectionNav active={active} variant="tabs" /> : null}
    </div>
  )
}
