export const projectGroups = ['Apps & AI', 'Homelab', 'Linux desktop'] as const
export type ProjectGroup = (typeof projectGroups)[number]

export type Project = {
  title: string
  group: ProjectGroup
  /** Its full page, #projects/<page>, when it has one. */
  page?: string
  summary: string
  tags: string[]
  href?: string
  hrefLabel?: string
  /** Key into diagrams in ./diagrams.ts */
  diagram?: string
}

export const projects: Project[] = [
  {
    title: 'Orbit: Phone Access to My Laptop and Homelab',
    group: 'Apps & AI',
    page: 'orbit',
    diagram: 'orbit',
    summary:
      'Android app that connects my phone to my laptop and home server over a private Tailscale network. It shows my day, syncs notes and study cards, browses files, and lets me see and control the laptop screen. A small hub on the server keeps the basics working when the laptop is off. Phones pair with a one-time code and can be removed at any time.',
    tags: ['Android', 'Python', 'JavaScript', 'Tailscale', 'Jan 2027'],
  },
  {
    title: 'Dispatch: Personal AI Assistant',
    group: 'Apps & AI',
    diagram: 'dispatch',
    summary:
      'Chat and voice assistant on my laptop with one lead and nine specialist roles. It uses Claude first, switches to free cloud models when needed, and can answer fully offline with a local model. Spoken answers are generated on the laptop.',
    tags: ['Python', 'Ollama', 'OpenRouter', 'Voice'],
  },
  {
    title: 'Study Hub',
    group: 'Apps & AI',
    summary:
      'Flashcard system for Japanese, Mandarin, networking, cloud, and coding. It schedules reviews by how well I remembered each card, and my progress stays in sync between laptop, phone, and Discord.',
    tags: ['Python', 'SQLite', 'JavaScript', 'Spaced repetition'],
  },
  {
    title: 'Arch Command Center',
    group: 'Linux desktop',
    summary:
      'Local dashboard for my Arch Linux laptop and homelab: system health, services, backups, and quick actions in one window. Its colors follow the desktop wallpaper, and it only listens on the laptop itself.',
    tags: ['Python', 'JavaScript', 'Arch', 'Monitoring'],
  },
  {
    title: 'Homelab n8n Workflows',
    group: 'Homelab',
    summary:
      'Self-hosted n8n workflows that run daily briefings, study drills, and homelab, backup, and security checks, with results sent to Discord and my phone.',
    tags: ['n8n', 'Automation', 'Discord', 'ntfy'],
    href: 'https://github.com/Wynn014/homelab-n8n-workflows',
    hrefLabel: 'GitHub',
  },
  {
    title: 'Prism: Multi-Model AI Comparison CLI',
    group: 'Apps & AI',
    diagram: 'prism',
    summary:
      'Python CLI that sends one prompt concurrently to three AI models via OpenRouter (Claude, DeepSeek, Grok), streams responses side by side in terminal panels, and runs a judge model to score answers (1–10) and synthesize a final Markdown report. Supports free-model mode, custom model flags, and an offline mock demo.',
    tags: ['Python', 'OpenRouter', 'CLI', 'Dec 2026'],
    href: 'https://github.com/Wynn014/prism',
    hrefLabel: 'GitHub',
  },
  {
    title: 'TrueNAS Home Lab & Automation Stack',
    group: 'Homelab',
    page: 'server',
    diagram: 'homelab-stack',
    summary:
      'Self-hosted TrueNAS SCALE server with 12 TB of drives in ZFS RAIDZ2, OpenWrt router, Tailscale mesh VPN, and Docker services (Homepage, Homelab NOC, Jellyfin, Immich, FileBrowser, n8n, Uptime Kuma, Prometheus, Grafana, AdGuard Home, Portainer).',
    tags: ['TrueNAS', 'OpenWrt', 'Tailscale', 'Docker'],
  },
  {
    title: 'Homelab NOC',
    group: 'Homelab',
    diagram: 'homelab-noc',
    summary:
      'Dark-terminal Network Operations Center dashboard with real-time server-side health checks, interactive hop-by-hop route trace, port registry, and CIDR calculator.',
    tags: ['Docker', 'Nginx', 'Tailscale', 'GitHub Pages'],
    href: 'https://wynn014.github.io/homelab-noc/',
    hrefLabel: 'Live demo',
  },
  {
    title: 'Homelab Sentinel',
    group: 'Homelab',
    diagram: 'homelab-sentinel',
    summary:
      'Simple local scripts that automatically back up and restore an Arch Linux laptop and a TrueNAS server.',
    tags: ['Arch', 'TrueNAS', 'Bash', 'Python'],
    href: 'https://github.com/Wynn014/homelab-sentinel',
    hrefLabel: 'GitHub',
  },
  {
    title: 'TrueNAS Login Monitor',
    group: 'Homelab',
    diagram: 'truenas-login-monitor',
    summary:
      'Lightweight script for TrueNAS SCALE that tracks admin login attempts and sends alerts.',
    tags: ['TrueNAS', 'Python', 'Monitoring', 'Alerts'],
    href: 'https://github.com/Wynn014/truenas-login-monitor',
    hrefLabel: 'GitHub',
  },
  {
    title: 'AI Fleet',
    group: 'Apps & AI',
    diagram: 'ai-fleet',
    summary:
      'Containerized Python multi-agent Discord automation bot on TrueNAS that pulls live host telemetry, including ZFS storage, CPU, RAM, uptime, and service health. It also saves notes and to-dos and runs study reviews from Discord.',
    tags: ['Discord', 'Python', 'Docker', 'TrueNAS'],
    href: 'https://github.com/Wynn014/truenas-ai-fleet',
    hrefLabel: 'GitHub',
  },
  {
    title: 'Arch Linux + Hyprland Rice',
    group: 'Linux desktop',
    page: 'workspaces',
    diagram: 'dotfiles',
    summary:
      'Daily-driver Arch setup with Hyprland, Caelestia dynamic theming, local Ollama, and custom desktop scripts.',
    tags: ['Arch', 'Hyprland', 'Caelestia', 'Ollama'],
    href: 'https://github.com/Wynn014/dotfiles',
    hrefLabel: 'GitHub',
  },
  {
    title: 'Hypr Spatial Audio',
    group: 'Linux desktop',
    diagram: 'hypr-spatial-audio',
    summary:
      'Simple spatial-audio daemon for Hyprland that shifts sound cues based on the active window.',
    tags: ['Hyprland', 'Python', 'Audio', 'Linux'],
    href: 'https://github.com/Wynn014/hypr-spatial-audio',
    hrefLabel: 'GitHub',
  },
  {
    title: 'Hypr Voice Orchestrator',
    group: 'Linux desktop',
    diagram: 'hypr-voice-orchestrator',
    summary:
      'Local voice controller for Hyprland that opens, closes, and switches apps and windows by voice.',
    tags: ['Hyprland', 'Python', 'faster-whisper', 'Voice'],
    href: 'https://github.com/Wynn014/hypr-voice-orchestrator',
    hrefLabel: 'GitHub',
  },
  {
    title: 'Kubernetes Homelab Lab',
    group: 'Homelab',
    diagram: 'k8s-homelab-lab',
    summary:
      'Simple hands-on Kubernetes lab using Docker, k3d, and kubectl with starter manifests and setup scripts.',
    tags: ['Kubernetes', 'k3d', 'Docker', 'kubectl'],
    href: 'https://github.com/Wynn014/k8s-homelab-lab',
    hrefLabel: 'GitHub',
  },
  {
    title: 'Kumpleto PH',
    group: 'Apps & AI',
    page: 'kumpleto',
    diagram: 'kumpleto-ph',
    summary:
      'Mobile-friendly, senior-friendly chat-style assistant that lists requirements for 13 Philippine government transactions, with fees shown as placeholders that link to official pages. Supports English, Taglish, Filipino, and Bisaya, plus search by PSA location code (PSGC). Built with HTML, CSS, and JavaScript and deployed on GitHub Pages.',
    tags: ['HTML', 'CSS', 'JavaScript', 'GitHub Pages'],
    href: 'https://wynn014.github.io/kumpleto-ph/',
    hrefLabel: 'Live site',
  },
]
