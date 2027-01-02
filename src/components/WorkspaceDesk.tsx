import { useState } from 'react'
import { workspaces } from '../data/workspaces'

/** Works like the real desktop: pick a number and that workspace slides in. */
export function WorkspaceDesk() {
  const [at, setAt] = useState(0)
  const now = workspaces[at]
  const go = (i: number) => setAt((i + workspaces.length) % workspaces.length)

  return (
    <div
      className="desk"
      onKeyDown={(e) => {
        if (e.ctrlKey || e.metaKey || e.altKey) return
        const i = workspaces.findIndex((w) => String(w.key) === e.key.toUpperCase())
        if (i >= 0) go(i)
        else if (e.key === 'ArrowDown' || e.key === 'ArrowRight') go(at + 1)
        else if (e.key === 'ArrowUp' || e.key === 'ArrowLeft') go(at - 1)
        else return
        e.preventDefault()
      }}
    >
      <div className="desk-screen">
        <div className="desk-view">
          <div className="desk-strip" style={{ translate: `0 ${(-100 * at) / workspaces.length}%`, height: `${workspaces.length * 100}%` }}>
            {workspaces.map((w, i) => (
              <div key={w.key} aria-hidden={i !== at}>
                <img src={`${import.meta.env.BASE_URL}shots/${w.file}`} alt={`${w.name} on my laptop`} loading={i > 1 ? 'lazy' : undefined} />
              </div>
            ))}
          </div>
        </div>
      </div>
      <div className="desk-names" role="group" aria-label="Workspaces">
        {workspaces.map((w, i) => (
          <button type="button" key={w.key} className={`filter-pill${i === at ? ' is-on' : ''}`} aria-pressed={i === at} onClick={() => go(i)}>
            <b>{w.key}</b> {w.name}
          </button>
        ))}
      </div>
      <p className="desk-text" role="status">
        <kbd>Super + {now.key}</kbd> {now.text}
      </p>
      <p className="fine">From my real laptop. Addresses and my city are hidden.</p>
    </div>
  )
}
