import { BrandMark } from './BrandMark'
import { profile } from '../data/profile'
import { useClock } from '../hooks/useClock'

export function TopBar() {
  const clock = useClock()

  return (
    <header className="topbar">
      <div className="topbar-brand">
        <BrandMark />
        <strong>{profile.brand}</strong>
      </div>
      <div className="topbar-meta">
        <span className="status-pill">
          <span className="status-dot" />
          <span className="label">BSIT · TIP QC</span>
        </span>
        <time className="clock-pill" dateTime={clock}>
          {clock} PHT
        </time>
      </div>
    </header>
  )
}
