/** Small line icons, 24 by 24, drawn for this site. */
const paths = {
  phone: 'M7 2.5h10v19H7zM11 18.5h2',
  laptop: 'M5 5h14v10H5zM2.5 19h19',
  server: 'M4 4h16v7H4zM4 13h16v7H4zM7.5 7.5h.01M7.5 16.5h.01M12 7.5h4.5M12 16.5h4.5',
  shield: 'M12 2.8l7.5 2.7v6c0 4.6-3 8-7.5 9.8-4.500-1.800-7.500-5.200-7.500-9.800v-6zM9 12l2.200 2.200L15.300 10',
  database: 'M4.500 6c0-1.700 3.300-3 7.500-3s7.500 1.300 7.500 3-3.300 3-7.500 3-7.500-1.300-7.500-3zM4.500 6v12c0 1.700 3.300 3 7.500 3s7.500-1.300 7.500-3V6M4.500 12c0 1.700 3.300 3 7.500 3s7.500-1.300 7.500-3',
  spark: 'M12 3l2.200 6.800L21 12l-6.800 2.200L12 21l-2.200-6.800L3 12l6.800-2.200z',
  chat: 'M4 4.500h16v11.500H11l-5 4v-4H4zM8 8.500h8M8 12h5',
  bell: 'M6 16.500V11a6 6 0 0112 0v5.500l1.500 1.500h-15zM10 20.500h4',
  terminal: 'M3 4.500h18v15H3zM7 9l3 3-3 3M12.500 15h4.500',
  globe: 'M12 3a9 9 0 100 18 9 9 0 000-18zM3 12h18M12 3c3 3 3.500 6 3.500 9s-.5 6-3.500 9c-3-3-3.500-6-3.500-9s.5-6 3.500-9z',
  box: 'M12 2.800l8.500 4.600v9.200L12 21.200l-8.500-4.600V7.400zM3.500 7.400L12 12l8.500-4.600M12 12v9.200',
  mic: 'M9 6a3 3 0 016 0v5a3 3 0 01-6 0zM5.500 11a6.500 6.500 0 0013 0M12 17.500V21',
  file: 'M6 2.800h8l4.500 4.500v14H6zM14 2.800v4.500h4.500M9 12.500h6.500M9 16.500h6.500',
  chart: 'M4 4v16h16M8 15.500v-4M12.500 15.500V7.500M17 15.500v-6',
  clock: 'M12 3a9 9 0 100 18 9 9 0 000-18zM12 7v5l3.500 2',
  route: 'M5 19.500a2 2 0 100-4 2 2 0 000 4zM19 8.500a2 2 0 100-4 2 2 0 000 4zM7 17.500h7a3.500 3.500 0 000-7h-4a3.500 3.500 0 010-7h7',
  sound: 'M4 9.500v5h3.500L12 18.500v-13L7.500 9.500zM15.500 9a4.500 4.500 0 010 6M18 6.500a8 8 0 010 11',
  window: 'M3 4.500h18v15H3zM3 9h18M6.500 6.800h.01M9.500 6.800h.01',
  camera: 'M3 7h11.5v10H3zM14.5 10.8l6-3.3v9l-6-3.300M6.500 10.200h2.500',
  check: 'M4 4h16v16H4zM8 12l3 3 5.500-6',
}

export type IconName = keyof typeof paths

export function Icon({ name, ...rest }: { name: IconName; x?: number; y?: number; width?: number; height?: number }) {
  return (
    <svg className="icon" viewBox="0 0 24 24" width={22} height={22} aria-hidden="true" {...rest}>
      <path d={paths[name]} />
    </svg>
  )
}

/** Picks the icon for a diagram part from its words. The first match wins. */
const words: [RegExp, IconName][] = [
  [/cctv/i, 'camera'],
  [/phone|orbit app/i, 'phone'],
  [/dispatch|claude|deepseek|grok|openrouter|ollama|judge|prism core|orchestrator|faster-whisper/i, 'spark'],
  [/n8n|router|lan\b|route trace|selector|matcher|ipc|clusterip|nodeport/i, 'route'],
  [/audit|auth\.log|events\.json|snapshot\.json|report|language|transaction|manifest/i, 'file'],
  [/tailscale|heal|restore|safe-update/i, 'shield'],
  [/truenas cron|memory|calendar/i, 'clock'],
  [/laptop|arch linux|away/i, 'laptop'],
  [/zfs|backup|smb|localstorage|snapshots/i, 'database'],
  [/server|truenas|homelab services|nginx c|k3d/i, 'server'],
  [/discord|chat|question/i, 'chat'],
  [/webhook|alert/i, 'bell'],
  [/mic|stt|dictation/i, 'mic'],
  [/sound|audio|pipewire|panning/i, 'sound'],
  [/dashboard|panels|telemetry|media/i, 'chart'],
  [/browser|pages|visitor|web|psgc|github/i, 'globe'],
  [/check|requirements/i, 'check'],
  [/docker|pods|deployment|automation/i, 'box'],
  [/\.py|\.sh|kubectl|script|kitty|hyprctl|update|registry/i, 'terminal'],
]

export function iconFor(text: string): IconName {
  return words.find(([w]) => w.test(text))?.[1] ?? 'window'
}
