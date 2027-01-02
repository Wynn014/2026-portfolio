import { useEffect, useRef, useState } from 'react'
import { useIsMobile } from '../hooks/useIsMobile'
import { Icon, type IconName } from './icons'

const wide = {
  size: '0 0 640 300',
  laptop: 'M 170 150 H 262 C 350 150 330 66 420 66 H 470',
  server: 'M 170 150 H 262 C 350 150 330 234 420 234 H 470',
  at: { phone: [20, 112], hub: [262, 150], name: [262, 200], laptop: [470, 28], server: [470, 196] },
}
const tall = {
  size: '0 0 330 330',
  laptop: 'M 165 86 V 158 C 165 215 79 190 79 250',
  server: 'M 165 86 V 158 C 165 215 251 190 251 250',
  at: { phone: [90, 8], hub: [165, 150], name: [240, 155], laptop: [4, 246], server: [176, 246] },
}

function Device({ x, y, icon, name, state, on = true }: { x: number; y: number; icon: IconName; name: string; state: string; on?: boolean }) {
  return (
    <g className={on ? 'device' : 'device off'}>
      <rect x={x} y={y} width={150} height={76} rx={14} />
      <Icon name={icon} x={x + 14} y={y + 25} width={26} height={26} />
      <text x={x + 52} y={y + 34}>
        {name}
      </text>
      <text className="state" x={x + 52} y={y + 54}>
        {state}
      </text>
    </g>
  )
}

/** How Orbit finds its way: the laptop answers, and the server takes over when the laptop is off. */
export function RouteDemo() {
  const [laptopOn, setLaptopOn] = useState(true)
  const [busy, setBusy] = useState(false)
  const [note, setNote] = useState('Try it: switch the laptop off, then send.')
  const shape = useIsMobile() ? tall : wide
  const { phone, hub, name, laptop, server } = shape.at
  const box = useRef<HTMLDivElement>(null)
  const frame = useRef(0)
  const target = laptopOn ? 'laptop' : 'server'

  useEffect(() => () => cancelAnimationFrame(frame.current), [])

  function send(to: 'laptop' | 'server') {
    cancelAnimationFrame(frame.current)
    const line = box.current?.querySelector<SVGPathElement>(`[data-path=${to}]`)
    const dots = [...(box.current?.querySelectorAll<SVGCircleElement>('.packet') ?? [])]
    if (!line) return
    const done = () => {
      for (const d of dots) d.style.opacity = '0'
      setBusy(false)
      setNote(to === 'laptop' ? 'The laptop answered.' : 'The laptop is off, so the server answered.')
    }
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return done()
    const length = line.getTotalLength()
    const start = performance.now()
    setBusy(true)
    setNote('Sending…')
    const step = (now: number) => {
      const t = (now - start) / 1500
      dots.forEach((d, i) => {
        const own = Math.min(1, Math.max(0, t - i * 0.018))
        // There, then back again
        const way = own < 0.5 ? own * 2 : 2 - own * 2
        const p = line.getPointAtLength(length * (way * way * (3 - 2 * way)))
        d.setAttribute('cx', String(p.x))
        d.setAttribute('cy', String(p.y))
        d.style.opacity = String(1 - i * 0.13)
      })
      if (t < 1) frame.current = requestAnimationFrame(step)
      else done()
    }
    frame.current = requestAnimationFrame(step)
  }

  function toggle() {
    const next = !laptopOn
    setLaptopOn(next)
    send(next ? 'laptop' : 'server')
  }

  return (
    <div className="route" ref={box}>
      <svg viewBox={shape.size} role="img" aria-label="The phone reaches the laptop or the server through Tailscale">
        {(['laptop', 'server'] as const).map((k) => (
          <path key={k} data-path={k} d={shape[k]} className={`wire${k === target ? ' on' : ''}`} />
        ))}
        <Device x={phone[0]} y={phone[1]} icon="phone" name="Phone" state="anywhere" />
        <g className="hub">
          <circle cx={hub[0]} cy={hub[1]} r={27} />
          <Icon name="shield" x={hub[0] - 12} y={hub[1] - 12} width={24} height={24} />
          <text x={name[0]} y={name[1]}>
            Tailscale
          </text>
        </g>
        <Device x={laptop[0]} y={laptop[1]} icon="laptop" name="Laptop" state={laptopOn ? 'answers first' : 'switched off'} on={laptopOn} />
        <Device x={server[0]} y={server[1]} icon="server" name="Server" state={laptopOn ? 'standing by' : 'taking over'} />
        {[0, 1, 2, 3, 4, 5].map((i) => (
          <circle key={i} className="packet" r={7 - i * 0.9} style={{ opacity: 0 }} />
        ))}
      </svg>
      <div className="route-controls">
        <button type="button" className="solid" disabled={busy} onClick={() => send(target)}>
          Send a message
        </button>
        <button type="button" role="switch" aria-checked={laptopOn} className="switch" onClick={toggle}>
          <i /> Laptop {laptopOn ? 'on' : 'off'}
        </button>
        <span role="status">{note}</span>
      </div>
    </div>
  )
}
