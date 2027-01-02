import { lazy, Suspense, useCallback, useState } from 'react'
import { ArchitectureDiagram } from '../components/ArchitectureDiagram'
import { DiagramModal } from '../components/DiagramModal'
import { OrbitBento } from '../components/OrbitBento'
import { WorkspaceDesk } from '../components/WorkspaceDesk'
import { projectGroups, projects, type Project, type ProjectGroup } from '../data/cards'
import { projectTabs as tabs } from '../data/sections'
import { diagrams } from '../data/diagrams'
import { featured, type Featured } from '../data/projects'
import { useIsMobile } from '../hooks/useIsMobile'
import { useTab } from '../hooks/useTab'

// The 3D library is large, so it loads on its own, only in this tab
const Hardware = lazy(() => import('../components/Hardware'))

function Main({ p }: { p: Featured }) {
  const mobile = useIsMobile()
  return (
    <>
      <div className="project-head">
        <h2 className="section-title">{p.title}</h2>
        {p.links.map((l) => (
          <a className="text-link" key={l.href} href={l.href} target="_blank" rel="noreferrer">
            {l.label} ↗
          </a>
        ))}
      </div>
      <p className="lede">{p.what}</p>
      <p className="facts">{p.facts}</p>
      {p.id === 'workspaces' ? <WorkspaceDesk /> : null}
      {p.id === 'orbit' ? <OrbitBento /> : null}
      {p.id === 'server' ? (
        <Suspense fallback={<div className="hardware-view" />}>
          <Hardware />
        </Suspense>
      ) : null}
      {p.shots?.map((s) => (
        <img className="shot" key={s.file} src={`${import.meta.env.BASE_URL}shots/${s.file}`} alt={s.alt} />
      ))}
      {p.diagram && p.id !== 'orbit' ? (
        <>
          <h3 className="block-title">How it fits together</h3>
          <p className="diagram-caption">{diagrams[p.diagram].caption}</p>
          <div className="diagram-wrap">
            <ArchitectureDiagram diagram={diagrams[p.diagram]} title={p.title} vertical={mobile || new Set(diagrams[p.diagram].nodes.map((n) => n.c)).size > 4} />
          </div>
        </>
      ) : null}
      {p.hook ? <p className="hook">{p.hook}</p> : null}
      <dl className={p.hook ? 'story long' : 'story'}>
        {p.story.map((s) => (
          <div key={s.label}>
            <dt>{s.label}</dt>
            <dd>{s.text}</dd>
          </div>
        ))}
      </dl>
    </>
  )
}

function All() {
  const [open, setOpen] = useState<Project | null>(null)
  const [group, setGroup] = useState<ProjectGroup | null>(null)
  const close = useCallback(() => setOpen(null), [])
  return (
    <>
      <h2 className="section-title">All projects</h2>
      <div className="pills" role="group" aria-label="Show">
        {[null, ...projectGroups].map((g) => (
          <button type="button" key={g ?? 'all'} className={`filter-pill${group === g ? ' is-on' : ''}`} aria-pressed={group === g} onClick={() => setGroup(g)}>
            {g ?? 'All'} ({projects.filter((p) => !g || p.group === g).length})
          </button>
        ))}
      </div>
      <div className="card-grid">
        {projects.filter((p) => !group || p.group === group).map((p) => (
          <article className="project-card" key={p.title}>
            <h3>{p.title}</h3>
            <p>{p.summary}</p>
            <div className="pills">
              {p.tags.map((t) => (
                <span className="pill" key={t}>
                  {t}
                </span>
              ))}
            </div>
            <div className="project-actions">
              {p.diagram && diagrams[p.diagram] ? (
                <button type="button" className="diagram-btn" onClick={() => setOpen(p)} aria-haspopup="dialog" aria-label={`View ${p.title} diagram`}>
                  View diagram
                </button>
              ) : null}
              {p.page ? (
                <a className="text-link" href={`#projects/${p.page}`}>
                  Full page →
                </a>
              ) : null}
              {p.href ? (
                <a className="text-link" href={p.href} target="_blank" rel="noreferrer">
                  {p.hrefLabel} ↗
                </a>
              ) : null}
            </div>
          </article>
        ))}
      </div>
      {open?.diagram ? <DiagramModal title={open.title} diagram={diagrams[open.diagram]} onClose={close} /> : null}
    </>
  )
}

export function ProjectsSection() {
  const { part } = useTab()
  const active = tabs.find((t) => t.id === part)?.id ?? tabs[0].id
  const main = featured.find((p) => p.id === active)
  return (
    <section className="profile-section">
      <nav className="subtabs" aria-label="Projects">
        {tabs.map((t) => (
          <a key={t.id} href={`#projects/${t.id}`} className={t.id === active ? 'is-on' : ''} aria-current={t.id === active ? 'page' : undefined}>
            {t.name}
          </a>
        ))}
      </nav>
      <div className="page" key={active}>
        {main ? <Main p={main} /> : <All />}
      </div>
    </section>
  )
}
