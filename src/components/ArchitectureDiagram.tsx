import { useId } from 'react'
import type { Diagram, DiagramTone } from '../data/diagrams'

type Rect = { x: number; y: number; w: number; h: number }

type Layout = {
  cellW: number
  cellH: number
  nodeW: number
  nodeH: number
  pad: number
}

const DESKTOP: Layout = { cellW: 210, cellH: 120, nodeW: 176, nodeH: 70, pad: 16 }
const MOBILE: Layout = { cellW: 190, cellH: 118, nodeW: 178, nodeH: 74, pad: 4 }
const GROUP_PAD = 10
const GROUP_LABEL = 22

const TONES: Record<DiagramTone, { fill: string; stroke: string }> = {
  core: { fill: 'rgba(56, 189, 248, 0.14)', stroke: 'rgba(56, 189, 248, 0.85)' },
  ext: { fill: 'rgba(167, 139, 250, 0.1)', stroke: 'rgba(167, 139, 250, 0.6)' },
  base: { fill: 'rgba(148, 163, 184, 0.08)', stroke: 'rgba(186, 210, 255, 0.32)' },
}

/** Point where the line from the rect center toward (tx, ty) leaves the rect. */
function edgePoint(rect: Rect, tx: number, ty: number, gap: number) {
  const cx = rect.x + rect.w / 2
  const cy = rect.y + rect.h / 2
  const dx = tx - cx
  const dy = ty - cy
  if (dx === 0 && dy === 0) return { x: cx, y: cy }
  const sx = dx === 0 ? Infinity : (rect.w / 2 + gap) / Math.abs(dx)
  const sy = dy === 0 ? Infinity : (rect.h / 2 + gap) / Math.abs(dy)
  const s = Math.min(sx, sy)
  return { x: cx + dx * s, y: cy + dy * s }
}

type ArchitectureDiagramProps = {
  diagram: Diagram
  title: string
  vertical: boolean
}

export function ArchitectureDiagram({ diagram, title, vertical }: ArchitectureDiagramProps) {
  const uid = useId().replace(/:/g, '')
  const L = vertical ? MOBILE : DESKTOP
  const hasGroups = (diagram.groups?.length ?? 0) > 0
  const top = L.pad + (hasGroups ? GROUP_LABEL + GROUP_PAD : 0)

  // Rows and columns swap on mobile so the flow reads top to bottom.
  const pos = diagram.nodes.map((n) => (vertical ? { ...n, c: n.r, r: n.c } : n))
  const minC = Math.min(...pos.map((n) => n.c))
  const minR = Math.min(...pos.map((n) => n.r))
  const maxC = Math.max(...pos.map((n) => n.c))
  const maxR = Math.max(...pos.map((n) => n.r))

  const rects = new Map<string, Rect>()
  for (const n of pos) {
    const cx = L.pad + GROUP_PAD + (n.c - minC) * L.cellW + L.cellW / 2
    const cy = top + (n.r - minR) * L.cellH + L.cellH / 2
    rects.set(n.id, { x: cx - L.nodeW / 2, y: cy - L.nodeH / 2, w: L.nodeW, h: L.nodeH })
  }

  const groupRects = (diagram.groups ?? []).map((g) => {
    const members = g.nodes.map((id) => rects.get(id)).filter((r): r is Rect => Boolean(r))
    const x = Math.min(...members.map((r) => r.x)) - GROUP_PAD
    const y = Math.min(...members.map((r) => r.y)) - GROUP_PAD - GROUP_LABEL
    const x2 = Math.max(...members.map((r) => r.x + r.w)) + GROUP_PAD
    const y2 = Math.max(...members.map((r) => r.y + r.h)) + GROUP_PAD
    const rect = { x, y, w: x2 - x, h: y2 - y }
    rects.set(g.id, rect)
    return { ...g, rect }
  })

  const width = 2 * (L.pad + GROUP_PAD) + (maxC - minC + 1) * L.cellW
  const height = top + (maxR - minR + 1) * L.cellH + L.pad + GROUP_PAD

  const arrow = `arrow-${uid}`
  const arrowStart = `arrow-start-${uid}`
  const titleId = `diagram-title-${uid}`
  const descId = `diagram-desc-${uid}`
  const labelOf = new Map(diagram.nodes.map((n) => [n.id, n.label]))
  for (const g of diagram.groups ?? []) labelOf.set(g.id, g.label)
  const description = diagram.edges
    .map((e) => `${labelOf.get(e.from)} ${e.both ? 'to and from' : 'to'} ${labelOf.get(e.to)}`)
    .join('. ')

  return (
    <svg
      className={vertical ? 'arch-diagram is-vertical' : 'arch-diagram'}
      viewBox={`0 0 ${width} ${height}`}
      role="img"
      aria-labelledby={`${titleId} ${descId}`}
    >
      <title id={titleId}>{`${title} architecture diagram`}</title>
      <desc id={descId}>{description}</desc>
      <defs>
        <marker id={arrow} viewBox="0 0 10 10" refX="8.5" refY="5" markerWidth="7" markerHeight="7" orient="auto">
          <path d="M 0 0 L 10 5 L 0 10 z" fill="#7dd3fc" />
        </marker>
        <marker id={arrowStart} viewBox="0 0 10 10" refX="1.5" refY="5" markerWidth="7" markerHeight="7" orient="auto">
          <path d="M 10 0 L 0 5 L 10 10 z" fill="#7dd3fc" />
        </marker>
      </defs>

      {groupRects.map((g) => (
        <g key={g.id}>
          <rect
            x={g.rect.x}
            y={g.rect.y}
            width={g.rect.w}
            height={g.rect.h}
            rx={16}
            fill="rgba(255, 255, 255, 0.025)"
            stroke="rgba(186, 210, 255, 0.24)"
            strokeDasharray="5 5"
          />
          <text x={g.rect.x + 12} y={g.rect.y + 20} className="arch-group-label">
            {g.label.toUpperCase()}
          </text>
        </g>
      ))}

      {diagram.edges.map((e) => {
        const a = rects.get(e.from)
        const b = rects.get(e.to)
        if (!a || !b) return null
        const p1 = edgePoint(a, b.x + b.w / 2, b.y + b.h / 2, 3)
        const p2 = edgePoint(b, a.x + a.w / 2, a.y + a.h / 2, 3)
        return (
          <line
            key={`${e.from}-${e.to}`}
            x1={p1.x}
            y1={p1.y}
            x2={p2.x}
            y2={p2.y}
            stroke="rgba(125, 211, 252, 0.75)"
            strokeWidth={1.6}
            strokeDasharray={e.dashed ? '5 4' : undefined}
            markerEnd={`url(#${arrow})`}
            markerStart={e.both ? `url(#${arrowStart})` : undefined}
          />
        )
      })}

      {pos.map((n) => {
        const r = rects.get(n.id)
        if (!r) return null
        const tone = TONES[n.tone ?? 'base']
        const sub = n.sub ?? []
        const lineH = vertical ? 16 : 15
        const labelGap = vertical ? 19 : 18
        const blockH = labelGap + sub.length * lineH
        const startY = r.y + (r.h - blockH) / 2 + (vertical ? 15 : 14)
        return (
          <g key={n.id}>
            <rect x={r.x} y={r.y} width={r.w} height={r.h} rx={12} fill="#0b1024" />
            <rect x={r.x} y={r.y} width={r.w} height={r.h} rx={12} fill={tone.fill} stroke={tone.stroke} strokeWidth={1.3} />
            <text x={r.x + r.w / 2} y={startY} textAnchor="middle" className="arch-node-label">
              {n.label}
            </text>
            {sub.map((line, i) => (
              <text key={line} x={r.x + r.w / 2} y={startY + labelGap + i * lineH} textAnchor="middle" className="arch-node-sub">
                {line}
              </text>
            ))}
          </g>
        )
      })}
    </svg>
  )
}
