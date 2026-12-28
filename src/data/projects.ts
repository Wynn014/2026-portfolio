export type Project = {
  title: string
  summary: string
  tags: string[]
  href?: string
  hrefLabel?: string
  /** Key into diagrams in ./diagrams.ts */
  diagram?: string
}

export const projects: Project[] = [
  {
    title: 'Prism — Multi-Model AI Comparison CLI',
    diagram: 'prism',
    summary:
      'Python CLI that sends one prompt concurrently to three AI models via OpenRouter (Claude, DeepSeek, Grok), streams responses side by side in terminal panels, and runs a judge model to score answers (1–10) and synthesize a final Markdown report. Supports free-model mode, custom model flags, and an offline mock demo.',
    tags: ['Python', 'OpenRouter', 'CLI', 'Dec 2026'],
    href: 'https://github.com/Wynn014/prism',
    hrefLabel: 'GitHub',
  },
  {
    title: 'TrueNAS Home Lab & Automation Stack',
    diagram: 'homelab-stack',
    summary:
      'Self-hosted TrueNAS SCALE server with a 10.9 TiB ZFS RAIDZ2 pool, OpenWrt router, Tailscale mesh VPN, and Docker services (Homepage, Homelab NOC, Jellyfin, Immich, FileBrowser, n8n, Uptime Kuma, AdGuard Home, Portainer).',
    tags: ['TrueNAS', 'OpenWrt', 'Tailscale', 'Docker'],
  },
  {
    title: 'Homelab NOC',
    diagram: 'homelab-noc',
    summary:
      'Dark-terminal Network Operations Center dashboard with real-time server-side health checks, interactive hop-by-hop route trace, port registry, and CIDR calculator.',
    tags: ['Docker', 'Nginx', 'Tailscale', 'GitHub Pages'],
    href: 'https://wynn014.github.io/homelab-noc/',
    hrefLabel: 'Live demo',
  },
  {
    title: 'Homelab Sentinel',
    diagram: 'homelab-sentinel',
    summary:
      'Simple local scripts that automatically back up and restore an Arch Linux laptop and a TrueNAS server.',
    tags: ['Arch', 'TrueNAS', 'Bash', 'Python'],
    href: 'https://github.com/Wynn014/homelab-sentinel',
    hrefLabel: 'GitHub',
  },
  {
    title: 'TrueNAS Login Monitor',
    diagram: 'truenas-login-monitor',
    summary:
      'Lightweight script for TrueNAS SCALE that tracks admin login attempts and sends alerts.',
    tags: ['TrueNAS', 'Python', 'Monitoring', 'Alerts'],
    href: 'https://github.com/Wynn014/truenas-login-monitor',
    hrefLabel: 'GitHub',
  },
  {
    title: 'AI Fleet',
    diagram: 'ai-fleet',
    summary:
      'Containerized Python multi-agent Discord automation bot on TrueNAS that pulls live host telemetry, including ZFS storage, CPU, RAM, uptime, and service health.',
    tags: ['Discord', 'Python', 'Docker', 'TrueNAS'],
    href: 'https://github.com/Wynn014/truenas-ai-fleet',
    hrefLabel: 'GitHub',
  },
  {
    title: 'Arch Linux + Hyprland Rice',
    diagram: 'dotfiles',
    summary:
      'Daily-driver Arch setup with Hyprland, Caelestia dynamic theming, local Ollama, and custom desktop scripts.',
    tags: ['Arch', 'Hyprland', 'Caelestia', 'Ollama'],
    href: 'https://github.com/Wynn014/dotfiles',
    hrefLabel: 'GitHub',
  },
  {
    title: 'Hypr Spatial Audio',
    diagram: 'hypr-spatial-audio',
    summary:
      'Simple spatial-audio daemon for Hyprland that shifts sound cues based on the active window.',
    tags: ['Hyprland', 'Python', 'Audio', 'Linux'],
    href: 'https://github.com/Wynn014/hypr-spatial-audio',
    hrefLabel: 'GitHub',
  },
  {
    title: 'Hypr Voice Orchestrator',
    diagram: 'hypr-voice-orchestrator',
    summary:
      'Local voice controller for Hyprland that opens, closes, and switches apps and windows by voice.',
    tags: ['Hyprland', 'Python', 'faster-whisper', 'Voice'],
    href: 'https://github.com/Wynn014/hypr-voice-orchestrator',
    hrefLabel: 'GitHub',
  },
  {
    title: 'Kubernetes Homelab Lab',
    diagram: 'k8s-homelab-lab',
    summary:
      'Simple hands-on Kubernetes lab using Docker, k3d, and kubectl with starter manifests and setup scripts.',
    tags: ['Kubernetes', 'k3d', 'Docker', 'kubectl'],
    href: 'https://github.com/Wynn014/k8s-homelab-lab',
    hrefLabel: 'GitHub',
  },
  {
    title: 'Kumpleto PH',
    diagram: 'kumpleto-ph',
    summary:
      'Mobile-friendly, senior-friendly chat-style assistant that lists requirements for 13 Philippine government transactions, with fees shown as placeholders that link to official pages. Supports English, Taglish, Filipino, and Bisaya, plus search by PSA location code (PSGC). Built with HTML, CSS, and JavaScript and deployed on GitHub Pages.',
    tags: ['HTML', 'CSS', 'JavaScript', 'GitHub Pages'],
    href: 'https://wynn014.github.io/kumpleto-ph/',
    hrefLabel: 'Live site',
  },
]
