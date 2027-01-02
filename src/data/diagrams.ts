export type DiagramTone = 'core' | 'ext' | 'base'

export type DiagramNode = {
  id: string
  /** Column on desktop (left to right). Rows and columns swap on mobile. */
  c: number
  /** Row on desktop (top to bottom). */
  r: number
  label: string
  sub?: string[]
  tone?: DiagramTone
}

export type DiagramGroup = {
  id: string
  label: string
  nodes: string[]
}

export type DiagramEdge = {
  from: string
  to: string
  both?: boolean
  dashed?: boolean
}

export type Diagram = {
  caption: string
  nodes: DiagramNode[]
  groups?: DiagramGroup[]
  edges: DiagramEdge[]
}

/** Architecture diagrams for the Selected work cards, keyed by each project's diagram id. */
export const diagrams: Record<string, Diagram> = {
  'orbit': {
    caption:
      'The phone talks to the laptop over Tailscale. When the laptop is off, a small hub on the home server answers instead and passes on notes and reviews later.',
    nodes: [
      { id: 'phone', c: 0, r: 1, label: 'Orbit app', sub: ['Android'], tone: 'ext' },
      { id: 'vpn', c: 1, r: 1, label: 'Tailscale', sub: ['private, encrypted'] },
      { id: 'laptop', c: 2, r: 0, label: 'Laptop gateway', sub: ['screen, files, AI'], tone: 'core' },
      { id: 'hub', c: 2, r: 2, label: 'Server hub', sub: ['always on'], tone: 'core' },
    ],
    edges: [
      { from: 'phone', to: 'vpn', both: true },
      { from: 'vpn', to: 'laptop', both: true },
      { from: 'vpn', to: 'hub', both: true },
      { from: 'laptop', to: 'hub', both: true, dashed: true },
    ],
  },
  'dispatch': {
    caption:
      'Dispatch picks the right specialist roles for each question, then uses Claude, free cloud models, or a local model, in that order.',
    nodes: [
      { id: 'ask', c: 0, r: 1, label: 'Your question', sub: ['typed or spoken'], tone: 'ext' },
      { id: 'lead', c: 1, r: 1, label: 'Dispatch', sub: ['lead + 9 roles'], tone: 'core' },
      { id: 'claude', c: 2, r: 0, label: 'Claude', sub: ['first choice'] },
      { id: 'free', c: 2, r: 1, label: 'OpenRouter', sub: ['free models'] },
      { id: 'local', c: 2, r: 2, label: 'Ollama', sub: ['offline'] },
    ],
    edges: [
      { from: 'ask', to: 'lead', both: true },
      { from: 'lead', to: 'claude' },
      { from: 'lead', to: 'free', dashed: true },
      { from: 'lead', to: 'local', dashed: true },
    ],
  },
  'prism': {
    caption:
      'Prism sends one question to three AI models through OpenRouter at the same time, streams their answers side by side, then a judge model scores them and saves the best answer as a Markdown report.',
    nodes: [
      { id: 'user', c: 0, r: 1, label: 'Your question', sub: ['prism.py CLI'], tone: 'ext' },
      { id: 'core', c: 1, r: 1, label: 'Prism core', sub: ['sends to 3 at once'], tone: 'core' },
      { id: 'claude', c: 2, r: 0, label: 'Claude', sub: ['member model'] },
      { id: 'deepseek', c: 2, r: 1, label: 'DeepSeek', sub: ['member model'] },
      { id: 'grok', c: 2, r: 2, label: 'Grok', sub: ['member model'] },
      { id: 'panels', c: 3, r: 0, label: 'Live panels', sub: ['streamed side by side'] },
      { id: 'judge', c: 3, r: 1, label: 'Judge model', sub: ['scores 1 to 10,', 'writes best answer'], tone: 'core' },
      { id: 'report', c: 4, r: 1, label: 'Markdown report', sub: ['saved in reports/'] },
    ],
    groups: [{ id: 'or', label: 'OpenRouter API', nodes: ['claude', 'deepseek', 'grok'] }],
    edges: [
      { from: 'user', to: 'core' },
      { from: 'core', to: 'claude' },
      { from: 'core', to: 'deepseek' },
      { from: 'core', to: 'grok' },
      { from: 'or', to: 'panels' },
      { from: 'or', to: 'judge' },
      { from: 'judge', to: 'report' },
    ],
  },
  'homelab-stack': {
    caption:
      'Home devices reach the TrueNAS SCALE server over the LAN, or through Tailscale when away, and TrueNAS serves SMB shares and runs Docker apps on a ZFS RAIDZ2 pool. The CCTV recorder is wired to the same LAN.',
    nodes: [
      { id: 'laptop', c: 0, r: 0.5, label: 'Laptop', sub: ['Arch + Windows'], tone: 'ext' },
      { id: 'phone', c: 0, r: 1.5, label: 'Phone', sub: ['files + photos'], tone: 'ext' },
      { id: 'away', c: 0, r: 3, label: 'Away from home', sub: ['laptop or phone'], tone: 'ext' },
      { id: 'cctv', c: 1, r: 0, label: 'CCTV recorder', sub: ['4 cameras, wired'], tone: 'ext' },
      { id: 'lan', c: 1, r: 1, label: 'Home LAN', sub: ['modem + lab router'] },
      { id: 'printer', c: 1, r: 2, label: 'Printer', sub: ['on Wi-Fi'], tone: 'ext' },
      { id: 'ts', c: 1, r: 3, label: 'Tailscale', sub: ['mesh VPN'] },
      { id: 'smb', c: 2, r: 1, label: 'SMB shares', sub: ['homes + media'] },
      { id: 'nas', c: 2, r: 2, label: 'TrueNAS SCALE', sub: ['home server'], tone: 'core' },
      { id: 'zfs', c: 2, r: 3, label: 'ZFS RAIDZ2 pool', sub: ['four 3 TB drives'] },
      { id: 'media', c: 3, r: 1, label: 'Media apps', sub: ['Jellyfin, Immich,', 'FileBrowser'] },
      { id: 'auto', c: 3, r: 2, label: 'Automation + DNS', sub: ['n8n, AdGuard Home'] },
      { id: 'dash', c: 3, r: 3, label: 'Dashboards', sub: ['Homelab NOC, Grafana,', 'Uptime Kuma, Portainer'] },
    ],
    groups: [{ id: 'docker', label: 'Docker apps', nodes: ['media', 'auto', 'dash'] }],
    edges: [
      { from: 'laptop', to: 'lan', both: true },
      { from: 'phone', to: 'lan', both: true },
      { from: 'lan', to: 'printer' },
      { from: 'cctv', to: 'lan', both: true },
      { from: 'away', to: 'ts', both: true },
      { from: 'lan', to: 'nas', both: true },
      { from: 'ts', to: 'nas', both: true },
      { from: 'nas', to: 'smb' },
      { from: 'nas', to: 'zfs', both: true },
      { from: 'nas', to: 'docker' },
    ],
  },
  'homelab-noc': {
    caption:
      'One build runs in two modes: a LIVE Nginx container on TrueNAS that checks real services through /api/health, and a DEMO copy on GitHub Pages that only uses safe sample data.',
    nodes: [
      { id: 'me', c: 0, r: 0, label: 'Your browser', sub: ['LAN or Tailscale'], tone: 'ext' },
      { id: 'visitor', c: 0, r: 2, label: 'Public visitor', sub: ['any browser'], tone: 'ext' },
      { id: 'nginx', c: 1, r: 0, label: 'Nginx container', sub: ['Docker on TrueNAS', 'LIVE mode'] },
      { id: 'pages', c: 1, r: 2, label: 'GitHub Pages', sub: ['demo config only', 'DEMO mode'] },
      { id: 'app', c: 2, r: 1, label: 'NOC dashboard', sub: ['dark terminal UI'], tone: 'core' },
      { id: 'health', c: 3, r: 0, label: 'Health checks', sub: ['/api/health probe'] },
      { id: 'trace', c: 3, r: 1, label: 'Route trace', sub: ['hop by hop topology'] },
      { id: 'ports', c: 3, r: 2, label: 'Port registry', sub: ['+ CIDR calculator'] },
      { id: 'svc', c: 4, r: 0, label: 'Homelab services', sub: ['TrueNAS + Docker apps'], tone: 'ext' },
    ],
    groups: [{ id: 'tools', label: 'Dashboard tools', nodes: ['health', 'trace', 'ports'] }],
    edges: [
      { from: 'me', to: 'nginx' },
      { from: 'visitor', to: 'pages' },
      { from: 'nginx', to: 'app' },
      { from: 'pages', to: 'app' },
      { from: 'app', to: 'tools' },
      { from: 'health', to: 'svc' },
    ],
  },
  'homelab-sentinel': {
    caption:
      'On the Arch laptop, safe-update.sh backs up configs before every update and restores them if checks fail, while TrueNAS cron runs nas-self-heal.py every 5 minutes to restart stopped apps and back up the config DB.',
    nodes: [
      { id: 'safe', c: 0, r: 0, label: 'safe-update.sh', sub: ['backs up configs', 'with SHA-256 manifest'], tone: 'core' },
      { id: 'upd', c: 1, r: 0, label: 'System update', sub: ['pacman + yay'] },
      { id: 'check', c: 2, r: 0, label: 'Health checks', sub: ['Hyprland, Caelestia,', 'Qt ABI, services'] },
      { id: 'restore', c: 3, r: 0, label: 'Auto-restore', sub: ['last good backup', '+ relaunch'] },
      { id: 'boot', c: 2, r: 1, label: 'Boot heal', sub: ['homelab-boot-heal', 'systemd service'] },
      { id: 'cron', c: 0, r: 2, label: 'TrueNAS cron', sub: ['every 5 minutes'] },
      { id: 'heal', c: 1, r: 2, label: 'nas-self-heal.py', sub: ['zero-AI watchdog'], tone: 'core' },
      { id: 'fix', c: 2, r: 2, label: 'Heal actions', sub: ['restart apps + SMB,', 'check pool health'] },
      { id: 'db', c: 3, r: 2, label: 'Config DB backup', sub: ['daily, SHA-256,', 'keeps 7'] },
      { id: 'snap', c: 4, r: 2, label: 'ZFS snapshots', sub: ['daily, 14 days kept', '+ weekly scrub'] },
    ],
    groups: [
      { id: 'arch', label: 'Arch laptop', nodes: ['safe', 'upd', 'check', 'restore', 'boot'] },
      { id: 'truenas', label: 'TrueNAS SCALE', nodes: ['cron', 'heal', 'fix', 'db', 'snap'] },
    ],
    edges: [
      { from: 'safe', to: 'upd' },
      { from: 'upd', to: 'check' },
      { from: 'boot', to: 'check' },
      { from: 'check', to: 'restore', dashed: true },
      { from: 'cron', to: 'heal' },
      { from: 'heal', to: 'fix' },
      { from: 'fix', to: 'db' },
    ],
  },
  'truenas-login-monitor': {
    caption:
      'A TrueNAS cron job runs collect.py to read the audit log and auth.log, save every login attempt once, and write a daily summary that n8n turns into a Discord recap.',
    nodes: [
      { id: 'audit', c: 0, r: 0, label: 'TrueNAS audit log', sub: ['Web UI + API logins'], tone: 'ext' },
      { id: 'auth', c: 0, r: 2, label: '/var/log/auth.log', sub: ['SSH logins'], tone: 'ext' },
      { id: 'collect', c: 1, r: 1, label: 'collect.py', sub: ['TrueNAS cron job'], tone: 'core' },
      { id: 'events', c: 2, r: 0, label: 'events.json', sub: ['each attempt, once'] },
      { id: 'snap', c: 2, r: 2, label: 'snapshot.json', sub: ['daily counts by IP'] },
      { id: 'n8n', c: 3, r: 2, label: 'n8n workflow', sub: ['reads the summary'] },
      { id: 'discord', c: 4, r: 2, label: 'Discord webhook', sub: ['daily recap alert'], tone: 'ext' },
    ],
    edges: [
      { from: 'audit', to: 'collect' },
      { from: 'auth', to: 'collect' },
      { from: 'collect', to: 'events' },
      { from: 'collect', to: 'snap' },
      { from: 'snap', to: 'n8n' },
      { from: 'n8n', to: 'discord' },
    ],
  },
  'ai-fleet': {
    caption:
      'Your Discord messages go to a Docker container on TrueNAS, where an owner-only orchestrator asks OpenRouter models for answers and calls Calendar, Gmail, Notion, and web tools when needed.',
    nodes: [
      { id: 'discord', c: 0, r: 1, label: 'Discord', sub: ['your messages'], tone: 'ext' },
      { id: 'bot', c: 1, r: 1, label: 'discord_bot.py', sub: ['owner-only check'] },
      { id: 'orch', c: 2, r: 1, label: 'Orchestrator', sub: ['personas + routing'], tone: 'core' },
      { id: 'tele', c: 2, r: 0, label: 'Host telemetry', sub: ['uptime, ZFS, services'] },
      { id: 'mem', c: 2, r: 2, label: 'Memory + routines', sub: ['chat memory, schedules'] },
      { id: 'or', c: 3, r: 0, label: 'OpenRouter', sub: ['AI model replies'], tone: 'ext' },
      { id: 'google', c: 3, r: 1, label: 'Calendar + Gmail', sub: ['Google APIs'], tone: 'ext' },
      { id: 'notion', c: 3, r: 2, label: 'Notion + web', sub: ['notes, live search'], tone: 'ext' },
    ],
    groups: [{ id: 'docker', label: 'Docker on TrueNAS SCALE', nodes: ['bot', 'orch', 'tele', 'mem'] }],
    edges: [
      { from: 'discord', to: 'bot', both: true },
      { from: 'bot', to: 'orch', both: true },
      { from: 'tele', to: 'orch' },
      { from: 'mem', to: 'orch', both: true },
      { from: 'orch', to: 'or', both: true },
      { from: 'orch', to: 'google', both: true },
      { from: 'orch', to: 'notion', both: true },
    ],
  },
  'dotfiles': {
    caption:
      'Arch Linux runs Hyprland from a Lua config, Caelestia Shell builds the bar and Material You colors from the wallpaper, and custom Python and Bash scripts add tools like the hotkey cheat sheet.',
    nodes: [
      { id: 'arch', c: 0, r: 1, label: 'Arch Linux', sub: ['base system'], tone: 'ext' },
      { id: 'hypr', c: 1, r: 1, label: 'Hyprland', sub: ['hyprland.lua config'], tone: 'core' },
      { id: 'ollama', c: 1, r: 2, label: 'Ollama', sub: ['local AI models'] },
      { id: 'cael', c: 2, r: 0, label: 'Caelestia Shell', sub: ['bar, launcher, lock'] },
      { id: 'scripts', c: 2, r: 1, label: 'Custom scripts', sub: ['Python, GTK3, Bash'] },
      { id: 'apps', c: 2, r: 2, label: 'Kitty + Wofi', sub: ['terminal, launcher'] },
      { id: 'colors', c: 3, r: 0, label: 'Dynamic colors', sub: ['Material You', 'from the wallpaper'] },
      { id: 'cheat', c: 3, r: 1, label: 'Hotkey cheat sheet', sub: ['Super + Home'] },
    ],
    edges: [
      { from: 'arch', to: 'hypr' },
      { from: 'arch', to: 'ollama' },
      { from: 'hypr', to: 'cael' },
      { from: 'hypr', to: 'scripts' },
      { from: 'hypr', to: 'apps' },
      { from: 'cael', to: 'colors' },
      { from: 'scripts', to: 'cheat' },
    ],
  },
  'hypr-spatial-audio': {
    caption:
      "The daemon listens to Hyprland's IPC event socket, picks a short sound cue for each window event, pans it left or right based on where the window sits, and plays it through PipeWire.",
    nodes: [
      { id: 'hypr', c: 0, r: 1, label: 'Hyprland', sub: ['window events'], tone: 'ext' },
      { id: 'sock', c: 1, r: 1, label: 'IPC socket', sub: ['.socket2.sock'] },
      { id: 'toggle', c: 2, r: 0, label: 'Toggle script', sub: ['spatial-audio-toggle.py'] },
      { id: 'daemon', c: 2, r: 1, label: 'Audio daemon', sub: ['spatial-audio-daemon.py'], tone: 'core' },
      { id: 'presets', c: 2, r: 2, label: 'Sound presets', sub: ['hybrid, tactile, chime', 'cached WAV files'] },
      { id: 'pan', c: 3, r: 1, label: 'Stereo panning', sub: ['left, center, right', 'by window position'] },
      { id: 'pw', c: 4, r: 1, label: 'PipeWire', sub: ['pw-play output'], tone: 'ext' },
    ],
    edges: [
      { from: 'hypr', to: 'sock' },
      { from: 'sock', to: 'daemon' },
      { from: 'toggle', to: 'daemon', dashed: true },
      { from: 'presets', to: 'daemon' },
      { from: 'daemon', to: 'pan' },
      { from: 'pan', to: 'pw' },
    ],
  },
  'hypr-voice-orchestrator': {
    caption:
      'Pressing the hotkey records your mic, faster-whisper turns the speech into text on your own laptop, and voice-orchestrator.py matches it to a hyprctl command, a system control, or typed dictation.',
    nodes: [
      { id: 'key', c: 0, r: 1, label: 'Hotkey', sub: ['press to start + stop'], tone: 'ext' },
      { id: 'mic', c: 1, r: 1, label: 'Mic recording', sub: ['pw-record'] },
      { id: 'stt', c: 2, r: 0, label: 'STT daemon', sub: ['voice-stt-daemon.py', 'keeps model loaded'] },
      { id: 'whisper', c: 2, r: 1, label: 'faster-whisper', sub: ['local speech to text'] },
      { id: 'match', c: 3, r: 1, label: 'Command matcher', sub: ['voice-orchestrator.py'], tone: 'core' },
      { id: 'pill', c: 3, r: 2, label: 'Listening pill', sub: ['GTK overlay'] },
      { id: 'hyprctl', c: 4, r: 0, label: 'hyprctl dispatch', sub: ['apps, windows, spaces'] },
      { id: 'sys', c: 4, r: 1, label: 'System controls', sub: ['volume, screenshots'] },
      { id: 'dict', c: 4, r: 2, label: 'Dictation', sub: ['wtype into the window'] },
    ],
    groups: [{ id: 'actions', label: 'Actions', nodes: ['hyprctl', 'sys', 'dict'] }],
    edges: [
      { from: 'key', to: 'mic' },
      { from: 'mic', to: 'whisper' },
      { from: 'stt', to: 'whisper', dashed: true },
      { from: 'whisper', to: 'match' },
      { from: 'match', to: 'pill' },
      { from: 'match', to: 'hyprctl' },
      { from: 'match', to: 'sys' },
      { from: 'match', to: 'dict' },
    ],
  },
  'k8s-homelab-lab': {
    caption:
      'A setup script installs Docker, k3d, and kubectl, k3d runs a 3-node cluster inside Docker, and kubectl applies an nginx Deployment with 3 self-healing Pods behind ClusterIP and NodePort Services.',
    nodes: [
      { id: 'setup', c: 0, r: 1, label: 'setup-k8s-lab.sh', sub: ['Docker, k3d, kubectl'], tone: 'ext' },
      { id: 'docker', c: 1, r: 0, label: 'Docker', sub: ['runs node containers'] },
      { id: 'kubectl', c: 1, r: 2, label: 'kubectl', sub: ['apply manifests/'] },
      { id: 'k3d', c: 2, r: 1, label: 'k3d cluster', sub: ['3 nodes in Docker'], tone: 'core' },
      { id: 'deploy', c: 3, r: 1, label: 'Deployment', sub: ['nginx, 3 replicas'] },
      { id: 'cip', c: 4, r: 0, label: 'ClusterIP Service', sub: ['port 80, in cluster'] },
      { id: 'pods', c: 4, r: 1, label: 'nginx Pods', sub: ['recreated if deleted'], tone: 'core' },
      { id: 'np', c: 4, r: 2, label: 'NodePort Service', sub: ['port 30080'] },
    ],
    edges: [
      { from: 'setup', to: 'docker' },
      { from: 'setup', to: 'kubectl' },
      { from: 'docker', to: 'k3d' },
      { from: 'kubectl', to: 'k3d' },
      { from: 'k3d', to: 'deploy' },
      { from: 'deploy', to: 'pods' },
      { from: 'cip', to: 'pods' },
      { from: 'np', to: 'pods' },
    ],
  },
  'kumpleto-ph': {
    caption:
      'A plain HTML, CSS, and JavaScript site on GitHub Pages asks for your language, matches your question to one of 13 government transactions, and builds a checklist that links to official pages for real fees.',
    nodes: [
      { id: 'lang', c: 0, r: 1, label: 'Language picker', sub: ['English, Taglish,', 'Filipino, Bisaya'], tone: 'ext' },
      { id: 'chat', c: 1, r: 1, label: 'Chat page', sub: ['questions + reply card'], tone: 'core' },
      { id: 'rules', c: 2, r: 0, label: 'Transaction data', sub: ['13 gov transactions'] },
      { id: 'psgc', c: 2, r: 2, label: 'PSGC search', sub: ['find by location code'] },
      { id: 'store', c: 3, r: 0, label: 'localStorage', sub: ['saved on this device'] },
      { id: 'list', c: 3, r: 1, label: 'Checklist', sub: ['requirements +', 'fee placeholders'] },
      { id: 'official', c: 4, r: 1, label: 'Official pages', sub: ['real fees + offices'], tone: 'ext' },
    ],
    groups: [{ id: 'site', label: 'Static site on GitHub Pages', nodes: ['lang', 'chat', 'rules', 'psgc', 'store', 'list'] }],
    edges: [
      { from: 'lang', to: 'chat' },
      { from: 'chat', to: 'rules' },
      { from: 'chat', to: 'psgc' },
      { from: 'rules', to: 'list' },
      { from: 'psgc', to: 'list' },
      { from: 'list', to: 'store' },
      { from: 'list', to: 'official' },
    ],
  },
}
