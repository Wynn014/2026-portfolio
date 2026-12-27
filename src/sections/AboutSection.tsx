import { profile } from '../data/profile'

export function AboutSection() {
  return (
    <section id="about" className="profile-section">
      <p className="kicker">About</p>
      <h1 className="hero-name">{profile.name}</h1>
      <p className="hero-role">
        {profile.role} at {profile.school}
      </p>
      <p className="hero-focus">{profile.focus}</p>
      <p className="school-full">{profile.schoolFull}</p>
      <p className="lede">{profile.intro}</p>
      <div className="pills" style={{ marginTop: 14 }}>
        {profile.skills.map((skill) => (
          <span className="pill" key={skill}>
            {skill}
          </span>
        ))}
      </div>
      <blockquote className="quote">“{profile.quote}”</blockquote>

      <p className="section-label">Education</p>
      <div className="education-list">
        {profile.education.map((entry) =>
          'levels' in entry ? (
            <article className="education-card" key={entry.school}>
              <h3>{entry.school}</h3>
              <div className="education-levels">
                {entry.levels.map((level) => (
                  <div className="education-row" key={level.title}>
                    <span>{level.title}</span>
                    <time>{level.dates}</time>
                  </div>
                ))}
              </div>
            </article>
          ) : (
            <article className="education-card" key={entry.title}>
              <div className="education-row">
                <h3>{entry.title}</h3>
                <time>{entry.dates}</time>
              </div>
              <p>{entry.org}</p>
            </article>
          ),
        )}
      </div>
    </section>
  )
}
