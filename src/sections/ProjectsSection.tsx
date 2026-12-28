import { useState } from 'react'
import { DiagramModal } from '../components/DiagramModal'
import { diagrams } from '../data/diagrams'
import { projects } from '../data/projects'

export function ProjectsSection() {
  const [openId, setOpenId] = useState<number | null>(null)
  const openProject = openId === null ? undefined : projects[openId]
  const openDiagram = openProject?.diagram ? diagrams[openProject.diagram] : undefined

  return (
    <section id="projects" className="profile-section">
      <p className="kicker">Projects</p>
      <h2 className="section-title">Selected work</h2>
      <div className="role-list">
        {projects.map((project, index) => (
          <article className="project-card" key={project.title}>
            <h3>{project.title}</h3>
            <p>{project.summary}</p>
            <div className="project-foot">
              <div className="pills">
                {project.tags.map((tag) => (
                  <span className="pill" key={tag}>
                    {tag}
                  </span>
                ))}
              </div>
              <div className="project-actions">
                {project.diagram && diagrams[project.diagram] ? (
                  <button
                    type="button"
                    className="diagram-btn"
                    onClick={() => setOpenId(index)}
                    aria-haspopup="dialog"
                    aria-label={`View ${project.title} architecture diagram`}
                  >
                    View Diagram
                  </button>
                ) : null}
                {project.href ? (
                  <a className="text-link" href={project.href} target="_blank" rel="noreferrer">
                    {project.hrefLabel} ↗
                  </a>
                ) : null}
              </div>
            </div>
          </article>
        ))}
      </div>
      {openProject && openDiagram ? (
        <DiagramModal title={openProject.title} diagram={openDiagram} onClose={() => setOpenId(null)} />
      ) : null}
    </section>
  )
}
