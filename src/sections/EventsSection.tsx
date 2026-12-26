import { useMemo, useState } from 'react'
import { events, type EventMode } from '../data/events'

type Filter = 'All' | EventMode

const filters: Filter[] = ['All', 'On-site', 'Online', 'Hybrid']

export function EventsSection() {
  const [filter, setFilter] = useState<Filter>('All')
  const visible = useMemo(
    () => (filter === 'All' ? events : events.filter((event) => event.mode === filter)),
    [filter],
  )

  return (
    <section id="events" className="profile-section">
      <p className="kicker">2026 Events</p>
      <h2 className="section-title">Where I showed up</h2>
      <div className="pills" style={{ marginBottom: 12 }}>
        {filters.map((item) => (
          <button
            type="button"
            key={item}
            className={`filter-pill${filter === item ? ' is-on' : ''}`}
            onClick={() => setFilter(item)}
          >
            {item}
          </button>
        ))}
      </div>
      <div className="event-list">
        {visible.map((event) => (
          <article className="event-row" key={`${event.date}-${event.title}`}>
            <span className="event-date">{event.date}</span>
            <div>
              <strong>{event.title}</strong>
              <span>{event.place}</span>
            </div>
            <span className={`mode ${event.mode}`}>{event.mode}</span>
          </article>
        ))}
      </div>
    </section>
  )
}
