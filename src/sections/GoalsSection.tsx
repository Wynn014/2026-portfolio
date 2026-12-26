import { goals, pursuits } from '../data/goals'

export function GoalsSection() {
  return (
    <section id="goals" className="profile-section">
      <p className="kicker">Goals</p>
      <h2 className="section-title">What I'm aiming for</h2>
      <div className="goal-list">
        {goals.map((goal, index) => (
          <div className="goal-row" key={goal}>
            <b>{String(index + 1).padStart(2, '0')}</b>
            <p>{goal}</p>
          </div>
        ))}
      </div>

      <p className="section-label">Programs</p>
      <div className="role-list">
        {pursuits.map((item) => (
          <div className="pursuit-row" key={item.title}>
            <strong>{item.title}</strong>
            <span className={`mode ${item.status}`}>{item.status}</span>
          </div>
        ))}
      </div>
    </section>
  )
}
