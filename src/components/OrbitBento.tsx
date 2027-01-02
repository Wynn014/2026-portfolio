import { useRef, useState, type PointerEvent } from 'react'
import { Icon } from './icons'
import { RouteDemo } from './RouteDemo'

const screens = [
  { name: 'System', file: 'orbit-system.webp', alt: 'Orbit showing my devices in 3D, each with its answer time' },
  { name: 'Study', file: 'orbit-study.webp', alt: 'Orbit with eleven ways to practise, from multiple choice to listening' },
  { name: 'Remote', file: 'orbit-remote.webp', alt: 'Orbit with buttons for the laptop, its apps and the homelab, plus an air mouse and a TV remote' },
  { name: 'Print', file: 'orbit-print.webp', alt: 'Orbit with my printer in 3D and buttons to print and scan' },
]

/** Orbit as a grid of glass tiles. The phone leans towards the pointer. */
export function OrbitBento() {
  const [at, setAt] = useState(0)
  const phone = useRef<HTMLDivElement>(null)

  function lean(e: PointerEvent<HTMLDivElement>) {
    if (e.pointerType === 'touch' || !phone.current) return
    const b = e.currentTarget.getBoundingClientRect()
    phone.current.style.transform = `rotateY(${((e.clientX - b.left) / b.width - 0.5) * 22}deg) rotateX(${(0.5 - (e.clientY - b.top) / b.height) * 14}deg)`
  }

  return (
    <div className="bento">
      <div className="tile tile-phone" onPointerMove={lean} onPointerLeave={() => phone.current && (phone.current.style.transform = '')}>
        <div className="phone" ref={phone}>
          {screens.map((s, i) => (
            <img key={s.name} src={`${import.meta.env.BASE_URL}shots/${s.file}`} alt={s.alt} aria-hidden={i !== at} className={i === at ? 'is-on' : ''} />
          ))}
        </div>
        <div className="segments" role="group" aria-label="Orbit screens" style={{ '--at': at } as React.CSSProperties}>
          {screens.map((s, i) => (
            <button type="button" key={s.name} aria-pressed={i === at} onClick={() => setAt(i)}>
              {s.name}
            </button>
          ))}
        </div>
        <p className="fine">Real screens of the app, with sample data</p>
      </div>
      <div className="tile tile-route">
        <h3>It always finds a way home</h3>
        <RouteDemo />
      </div>
      <div className="tile">
        <Icon name="shield" />
        <h3>Private by default</h3>
        <p>Only devices on my own Tailscale network can reach it. A new phone needs a one-time code.</p>
      </div>
      <div className="tile">
        <Icon name="laptop" />
        <h3>The whole laptop</h3>
        <p>I can see the screen, control it, and move files from my phone.</p>
      </div>
    </div>
  )
}
