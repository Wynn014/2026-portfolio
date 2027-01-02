import { useId } from 'react'
import type { Diagram } from '../data/diagrams'
import { Icon, iconFor } from './icons'

type Rect = { x: number; y: number; w: number; h: number }

const PAD = 14
const GROUP_PAD = 14
const GROUP_LABEL = 26

/** A smooth line between the two sides that face each other. */
function link(a: Rect, b: Rect, NODE_W: number, NODE_H: number) {
  const ax = a.x + a.w / 2
  const ay = a.y + a.h / 2
  const bx = b.x + b.w / 2
  const by = b.y + b.h / 2
  const inside = (v: number, from: number, size: number) => Math.min(from + size - 30, Math.max(from + 30, v))
  const gapX = Math.max(b.x - (a.x + a.w), a.x - (b.x + b.w))
  const gapY = Math.max(b.y - (a.y + a.h), a.y - (b.y + b.h))
  if (gapX >= gapY) {
    const s = bx > ax ? 1 : -1
    const x1 = ax + (s * a.w) / 2
    const x2 = bx - (s * b.w) / 2
    const y1 = a.h > NODE_H ? inside(by, a.y, a.h) : ay
    const y2 = b.h > NODE_H ? inside(ay, b.y, b.h) : by
    const m = (x1 + x2) / 2
    return `M ${x1} ${y1} C ${m} ${y1} ${m} ${y2} ${x2} ${y2}`
  }
  const s = by > ay ? 1 : -1
  const y1 = ay + (s * a.h) / 2
  const y2 = by - (s * b.h) / 2
  const x1 = a.w > NODE_W ? inside(bx, a.x, a.w) : ax
  const x2 = b.w > NODE_W ? inside(ax, b.x, b.w) : bx
  const m = (y1 + y2) / 2
  return `M ${x1} ${y1} C ${x1} ${m} ${x2} ${m} ${x2} ${y2}`
}

export function ArchitectureDiagram({ diagram, title, vertical }: { diagram: Diagram; title: string; vertical: boolean }) {
  const uid = useId().replace(/[^a-z0-9]/gi, '')
  // On a phone the boxes are narrow, with the icon on top
  const NODE_W = vertical ? 168 : 226
  const NODE_H = vertical ? 112 : 88
  const cellW = vertical ? NODE_W + 12 : NODE_W + 62
  const cellH = vertical ? NODE_H + 44 : NODE_H + 36
  const top = PAD + (diagram.groups?.length ? GROUP_LABEL + GROUP_PAD : 0)

  // Rows and columns swap on a phone, so the flow reads from top to bottom
  const pos = diagram.nodes.map((n) => (vertical ? { ...n, c: n.r, r: n.c } : n))
  const minC = Math.min(...pos.map((n) => n.c))
  const minR = Math.min(...pos.map((n) => n.r))
  const maxC = Math.max(...pos.map((n) => n.c))
  const maxR = Math.max(...pos.map((n) => n.r))

  const rects = new Map<string, Rect>()
  for (const n of pos) rects.set(n.id, { x: PAD + GROUP_PAD + (n.c - minC) * cellW, y: top + (n.r - minR) * cellH, w: NODE_W, h: NODE_H })
  const groups = (diagram.groups ?? []).map((g) => {
    const members = g.nodes.flatMap((id) => rects.get(id) ?? [])
    const x = Math.min(...members.map((r) => r.x)) - GROUP_PAD
    const y = Math.min(...members.map((r) => r.y)) - GROUP_PAD - GROUP_LABEL
    const rect = {
      x,
      y,
      w: Math.max(...members.map((r) => r.x + r.w)) + GROUP_PAD - x,
      h: Math.max(...members.map((r) => r.y + r.h)) + GROUP_PAD - y,
    }
    rects.set(g.id, rect)
    return { ...g, rect }
  })
  const width = 2 * (PAD + GROUP_PAD) + (maxC - minC) * cellW + NODE_W
  const height = top + (maxR - minR) * cellH + NODE_H + GROUP_PAD + PAD

  const labelOf = new Map([...diagram.nodes, ...(diagram.groups ?? [])].map((n) => [n.id, n.label]))
  const description = diagram.edges.map((e) => `${labelOf.get(e.from)} ${e.both ? 'to and from' : 'to'} ${labelOf.get(e.to)}`).join('. ')

  return (
    <svg className="arch-diagram" viewBox={`0 0 ${width} ${height}`} style={{ minWidth: width * (vertical ? 0.7 : 0.66), maxWidth: width * 1.1 }} role="img" aria-label={`${title}: ${description}`}>
      <defs>
        <linearGradient id={`glass${uid}`} x1="0" y1="0" x2="0.5" y2="1">
          <stop offset="0" stopColor="#fff" stopOpacity="0.15" />
          <stop offset="1" stopColor="#fff" stopOpacity="0.045" />
        </linearGradient>
        <linearGradient id={`core${uid}`} x1="0" y1="0" x2="0.5" y2="1">
          <stop offset="0" stopColor="#38b8f8" stopOpacity="0.4" />
          <stop offset="1" stopColor="#38b8f8" stopOpacity="0.1" />
        </linearGradient>
      </defs>
      {groups.map((g) => (
        <g key={g.id}>
          <rect className="arch-group" x={g.rect.x} y={g.rect.y} width={g.rect.w} height={g.rect.h} rx={14} />
          <text className="arch-group-label" x={g.rect.x + GROUP_PAD} y={g.rect.y + 24}>
            {g.label}
          </text>
        </g>
      ))}
      {diagram.edges.map((e) => {
        const a = rects.get(e.from)
        const b = rects.get(e.to)
        if (!a || !b) return null
        const d = link(a, b, NODE_W, NODE_H)
        return (
          <g key={`${e.from}-${e.to}`} className={e.dashed ? 'arch-link is-rare' : 'arch-link'}>
            <path d={d} />
            <path className="flow" d={d} pathLength={100} />
            {e.both ? <path className="flow back" d={d} pathLength={100} /> : null}
          </g>
        )
      })}
      {pos.map((n) => {
        const r = rects.get(n.id)
        if (!r) return null
        const sub = n.sub ?? []
        const first = vertical ? r.y + 62 : r.y + NODE_H / 2 + 6 - sub.length * 9
        const tx = vertical ? r.x + NODE_W / 2 : r.x + 50
        return (
          <g key={n.id} className={`arch-node ${n.tone ?? 'base'}${vertical ? ' stacked' : ''}`}>
            <rect className="arch-solid" x={r.x} y={r.y} width={r.w} height={r.h} rx={12} />
            <rect className="arch-glass" x={r.x} y={r.y} width={r.w} height={r.h} rx={12} fill={`url(#${n.tone === 'core' ? 'core' : 'glass'}${uid})`} />
            <Icon name={iconFor(`${n.label} ${n.label.includes(' ') ? '' : sub.join(' ')}`)} x={vertical ? tx - 12 : r.x + 14} y={vertical ? r.y + 12 : r.y + NODE_H / 2 - 12} width={24} height={24} />
            <text className="arch-node-label" x={tx} y={first}>
              {n.label}
            </text>
            {sub.map((line, i) => (
              <text key={line} className="arch-node-sub" x={tx} y={first + 18 * (i + 1)}>
                {line}
              </text>
            ))}
          </g>
        )
      })}
    </svg>
  )
}
