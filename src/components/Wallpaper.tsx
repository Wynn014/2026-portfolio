const orbs = [
  { w: 460, left: '4%', top: '6%', color: 'rgba(34, 211, 238, 0.22)', dur: '22s', delay: '0s' },
  { w: 420, left: '68%', top: '58%', color: 'rgba(139, 92, 246, 0.24)', dur: '26s', delay: '-7s' },
  { w: 280, left: '48%', top: '12%', color: 'rgba(56, 189, 248, 0.16)', dur: '18s', delay: '-3s' },
  { w: 320, left: '78%', top: '18%', color: 'rgba(99, 102, 241, 0.16)', dur: '24s', delay: '-9s' },
  { w: 260, left: '18%', top: '68%', color: 'rgba(45, 212, 191, 0.14)', dur: '20s', delay: '-4s' },
  { w: 360, left: '42%', top: '78%', color: 'rgba(167, 139, 250, 0.14)', dur: '28s', delay: '-11s' },
]

export function Wallpaper() {
  return (
    <>
      <div className="wallpaper" aria-hidden="true">
        {orbs.map((orb) => (
          <span
            key={`${orb.left}-${orb.top}`}
            className="orb"
            style={{
              width: orb.w,
              height: orb.w,
              left: orb.left,
              top: orb.top,
              background: `radial-gradient(circle at center, ${orb.color} 0%, transparent 68%)`,
              animationDuration: orb.dur,
              animationDelay: orb.delay,
            }}
          />
        ))}
      </div>
      <div className="grain" aria-hidden="true" />
    </>
  )
}
