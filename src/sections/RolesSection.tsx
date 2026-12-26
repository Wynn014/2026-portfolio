import { profile } from '../data/profile'

export function RolesSection() {
  return (
    <section id="roles" className="profile-section">
      <p className="kicker">Roles</p>
      <h2 className="section-title">Where I serve</h2>
      <div className="role-list">
        {profile.roles.map((role) => (
          <div className="role-row" key={`${role.org}-${role.title}`}>
            <strong>
              {role.title} · {role.org}
            </strong>
            <span>{role.detail}</span>
          </div>
        ))}
      </div>

      <p className="section-label">Upcoming</p>
      <div className="role-list">
        {profile.upcomingRoles.map((role) => (
          <div className="role-row" key={`${role.org}-${role.title}`}>
            <strong>
              {role.title} · {role.org}
            </strong>
            <span>{role.detail}</span>
          </div>
        ))}
      </div>
    </section>
  )
}
