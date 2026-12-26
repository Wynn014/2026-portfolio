export type Project = {
  title: string
  summary: string
  tags: string[]
  href?: string
  hrefLabel?: string
}

export const projects: Project[] = [
  {
    title: 'TrueNAS Home Lab & Automation Stack',
    summary:
      'Self-hosted TrueNAS SCALE server, OpenWrt router, Tailscale mesh VPN, and Docker services (Homepage, Homelab NOC, Jellyfin, Immich, FileBrowser, n8n, Uptime Kuma, AdGuard Home, Portainer), plus a Cryptomator AES-256 encrypted photo vault.',
    tags: ['TrueNAS', 'OpenWrt', 'Tailscale', 'Docker'],
  },
  {
    title: 'Homelab NOC',
    summary:
      'Dark-terminal Network Operations Center dashboard with real-time server-side health checks, interactive hop-by-hop route trace, port registry, and CIDR calculator.',
    tags: ['Docker', 'Nginx', 'Tailscale', 'GitHub Pages'],
    href: 'https://wynn014.github.io/homelab-noc/',
    hrefLabel: 'Live demo',
  },
  {
    title: 'AI Fleet',
    summary:
      'Self-hosted multi-bot workflow running on TrueNAS, connected to Discord, Telegram, and n8n for daily reminders, language drills, and weekly reviews.',
    tags: ['Discord', 'Telegram', 'n8n', 'Docker'],
  },
  {
    title: 'Arch Linux + Hyprland Rice',
    summary:
      'Daily-driver Arch setup with Hyprland, Caelestia dynamic theming, local Ollama, and custom desktop scripts.',
    tags: ['Arch', 'Hyprland', 'Caelestia', 'Ollama'],
    href: 'https://github.com/Wynn014/dotfiles',
    hrefLabel: 'GitHub',
  },
  {
    title: 'Kumpleto PH',
    summary: 'Live web project built and deployed on GitHub Pages.',
    tags: ['Web', 'GitHub Pages'],
    href: 'https://wynn014.github.io/kumpleto-ph/',
    hrefLabel: 'Live site',
  },
]
