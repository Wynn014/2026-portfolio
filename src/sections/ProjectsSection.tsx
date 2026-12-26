import { projects } from '../data/projects'

export function ProjectsSection() {
  return (
    <section id="projects" className="profile-section">
      <p className="kicker">Projects</p>
      <h2 className="section-title">Selected work</h2>
      <div className="role-list">
        {projects.map((project) => (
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
              {project.href ? (
                <a className="text-link" href={project.href} target="_blank" rel="noreferrer">
                  {project.hrefLabel} ↗
                </a>
              ) : null}
            </div>
          </article>
        ))}
      </div>
    </section>
  )
}
