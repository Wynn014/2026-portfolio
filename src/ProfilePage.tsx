import { useEffect } from 'react'
import { SectionNav } from './components/SectionNav'
import { TopBar } from './components/TopBar'
import { sections, type SectionId } from './data/sections'
import { scrollToSection, useActiveSection } from './hooks/useActiveSection'
import { useIsMobile } from './hooks/useIsMobile'
import { AboutSection } from './sections/AboutSection'
import { CertsSection } from './sections/CertsSection'
import { ContactSection } from './sections/ContactSection'
import { EventsSection } from './sections/EventsSection'
import { GoalsSection } from './sections/GoalsSection'
import { ProjectsSection } from './sections/ProjectsSection'
import { RolesSection } from './sections/RolesSection'

export function ProfilePage() {
  const mobile = useIsMobile()
  const { active, setActive } = useActiveSection()

  useEffect(() => {
    const hash = window.location.hash.replace('#', '') as SectionId
    if (sections.some((section) => section.id === hash)) {
      setActive(hash)
      window.requestAnimationFrame(() => scrollToSection(hash))
    }
  }, [setActive])

  return (
    <div className="profile-page">
      <TopBar />
      <div className="profile-layout">
        {mobile ? null : <SectionNav active={active} variant="rail" onSelect={setActive} />}
        <main className="profile-card glass">
          <AboutSection />
          <RolesSection />
          <GoalsSection />
          <ProjectsSection />
          <CertsSection />
          <EventsSection />
          <ContactSection />
        </main>
      </div>
      {mobile ? <SectionNav active={active} variant="tabs" onSelect={setActive} /> : null}
    </div>
  )
}
