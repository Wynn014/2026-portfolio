export type Shot = { file: string; alt: string; note?: string }

export type Featured = {
  /** Its tab in the address, #projects/<id>. */
  id: string
  title: string
  /** One plain sentence: what it is. */
  what: string
  facts: string
  shots?: Shot[]
  /** True stories only: each one happened and is in PROGRESS.md or the repository. */
  story: { label: string; text: string }[]
  /** One strong line above the story. */
  hook?: string
  diagram?: string
  links: { label: string; href: string }[]
}

export const featured: Featured[] = [
  {
    id: 'workspaces',
    title: 'My Arch workspaces',
    what: 'Every number key on my laptop opens a tool I made for it. This is what I look at all day.',
    facts: 'Arch Linux, Hyprland, Python, JavaScript, SQLite',
    story: [
      { label: 'Why number keys', text: 'One key, one tool. I press Super + 3 and see my whole system, with no browser tabs to dig through.' },
      { label: 'What broke', text: 'My lab router told every device to use it for DNS, then refused every lookup. I turned that off and put the router on the NetLab map, so I can see it.' },
      { label: 'What keeps it working', text: 'Ten checks run every morning at 10. If one fails, my phone gets an alert. If all pass, I hear nothing.' },
    ],
    links: [{ label: 'My dotfiles', href: 'https://github.com/Wynn014/dotfiles' }],
  },
  {
    id: 'server',
    title: 'My home server',
    what: 'A TrueNAS machine that keeps my photos, media, automations and monitoring at home. Its four drives hold 12 TB, and half of that is spare in case drives fail.',
    facts: 'TrueNAS SCALE, ZFS RAIDZ2, Docker, OpenWrt, Tailscale',
    story: [
      { label: 'What runs on it', text: 'Immich keeps my photos, Jellyfin plays my media, and n8n runs my daily briefings and backup checks.' },
      { label: 'What broke', text: 'Immich stopped twice while converting new videos. The server had memory left, but Immich had reached its own limit, so I raised it.' },
      { label: 'What I rely on', text: 'Two drives can fail without losing files. My laptop is backed up to it every night.' },
    ],
    diagram: 'homelab-stack',
    links: [],
  },
  {
    id: 'relay',
    title: 'Relay',
    what: 'An Android app that lets me reach my laptop and server from my phone, over a private network.',
    facts: 'Android, Python, JavaScript, Tailscale. Started January 2027',
    hook: 'I wanted my whole setup in my pocket: laptop, server, notes, all of it.',
    story: [
      { label: 'One app, two brains', text: 'My laptop answers first. If it is off, a small hub on my server takes over, so the basics still work.' },
      { label: 'Locked by default', text: 'It is not open to the internet. A new phone needs a six-digit code from my laptop, and I can remove a lost phone with one command.' },
      { label: 'The bug that looked random', text: 'Remote kept failing for no clear reason. It only happened while my Pomodoro timer was hidden: that window had no workspace number, and Relay tripped over it. Now a test covers it.' },
      { label: 'Tested, not hoped', text: 'More than 170 automated tests check the app and the laptop side, from pairing to odd windows.' },
    ],
    diagram: 'relay',
    links: [],
  },
  {
    id: 'kumpleto',
    title: 'Kumpleto PH',
    what: 'Tells you what to bring for 13 government transactions. Answer two short questions and get a checklist, in English, Taglish, Filipino or Bisaya.',
    facts: 'HTML, CSS, JavaScript',
    shots: [{ file: 'kumpleto-services.webp', alt: 'The list of government services on Kumpleto PH, such as passport, national ID and birth certificate' }],
    hook: 'People look for requirements in Facebook groups, then get sent home for one missing paper.',
    story: [
      { label: 'Youngest in the room', text: 'I was the only first-year at Grok Build Manila on December 5, and I had no team. With little time, I built the first version and pitched it alone.' },
      { label: 'Then it kept growing', text: 'Eight days later it covered 13 transactions, four languages, and all 1,642 cities and municipalities in the Philippines.' },
      { label: 'No guessing', text: 'If an official page does not confirm a fee, you see a blank and a link. A wrong amount can waste a whole trip.' },
      { label: 'Made for seniors too', text: 'Large text, big buttons, plain words, no pop-ups and no time limits. You can even ask by voice.' },
    ],
    diagram: 'kumpleto-ph',
    links: [{ label: 'Open the site', href: 'https://wynn014.github.io/kumpleto-ph/' }],
  },
]
