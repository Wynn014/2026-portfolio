import { links } from '../data/goals'
import { profile } from '../data/profile'

const github = links.find((l) => l.label === 'GitHub')

export function AboutSection() {
  return (
    <section id="about" className="profile-section">
      <div className="hero">
        <div>
          <p className="kicker">About</p>
          <h1 className="hero-name">{profile.name}</h1>
          <p className="hero-role">
            {profile.role} at {profile.school}
          </p>
          <p className="hero-focus">{profile.focus}</p>
        </div>
        <img className="portrait" src={`${import.meta.env.BASE_URL}shots/wynn.webp`} alt={`${profile.name} at a laptop`} width={1116} height={1116} />
      </div>
      <p className="school-full">{profile.schoolFull}</p>
      <p className="lede">{profile.intro}</p>
      <nav className="shortcuts" aria-label="Shortcuts">
        <a className="is-main" href="#projects">See my projects</a>
        <a href="#certs">Certificates</a>
        <a href="#contact">Contact me</a>
        {github ? (
          <a href={github.href} target="_blank" rel="noreferrer">
            GitHub ↗
          </a>
        ) : null}
      </nav>
      <div className="pills" style={{ marginTop: 14 }}>
        {profile.skills.map((skill) => (
          <span className="pill" key={skill}>
            {skill}
          </span>
        ))}
      </div>
      <blockquote className="quote">
        “{profile.quote}”
        <cite className="quote-cite">- {profile.name}</cite>
      </blockquote>

      <p className="section-label">Education</p>
      <div className="education-list">
        {profile.education.map((entry) => (
          <article className="education-card" key={entry.title}>
            <div className="education-row">
              <h3>{entry.title}</h3>
              <time>{entry.dates}</time>
            </div>
            <p>{entry.org}</p>
          </article>
        ))}
      </div>
    </section>
  )
}
