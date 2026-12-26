import { useEffect, useState } from 'react'

function formatPht(now: Date) {
  return new Intl.DateTimeFormat('en-PH', {
    timeZone: 'Asia/Manila',
    hour: 'numeric',
    minute: '2-digit',
    hour12: true,
  }).format(now)
}

export function useClock() {
  const [label, setLabel] = useState(() => formatPht(new Date()))

  useEffect(() => {
    const tick = () => setLabel(formatPht(new Date()))
    tick()
    const id = window.setInterval(tick, 1000 * 15)
    return () => window.clearInterval(id)
  }, [])

  return label
}
