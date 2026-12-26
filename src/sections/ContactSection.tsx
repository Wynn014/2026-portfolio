import { links } from '../data/goals'

export function ContactSection() {
  return (
    <section id="contact" className="profile-section">
      <p className="kicker">Contact</p>
      <h2 className="section-title">Links</h2>
      <div className="link-list">
        {links.map((link) => (
          <a
            className="link-row"
            key={link.label}
            href={link.href}
            target={link.href.startsWith('mailto:') ? undefined : '_blank'}
            rel={link.href.startsWith('mailto:') ? undefined : 'noreferrer'}
          >
            <span>
              <small>{link.label}</small>
              <strong style={{ display: 'block', marginTop: 2 }}>{link.value}</strong>
            </span>
            <span className="text-link">Open ↗</span>
          </a>
        ))}
      </div>
    </section>
  )
}
