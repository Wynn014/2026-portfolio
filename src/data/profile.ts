export const profile = {
  name: 'Whinzen Ayhon',
  brand: 'Whinzen Ayhon',
  role: 'First-year BSIT student',
  focus: 'Aspiring DevOps, Cloud & Network Engineer',
  school: 'TIP QC',
  schoolFull: 'Technological Institute of the Philippines, Quezon City',
  intro:
    'First-year BSIT student at T.I.P. Quezon City focused on DevOps, cloud, and computer networking. I build and run a self-hosted TrueNAS SCALE homelab with Docker containers, a Tailscale mesh VPN, n8n workflow automation, and live monitoring dashboards, backed by Cisco Networking Academy and AWS training. Seeking a junior DevOps, platform, SRE, or cloud internship.',
  quote:
    "The choices you take today will shape your future, just don't give up and always show up and someday you will just look back and realize how far you've come.",
  skills: [
    'Linux / Arch',
    'Networking',
    'TrueNAS',
    'Docker',
    'Kubernetes / k3d',
    'Tailscale',
    'Python',
    'C++',
    'Cloud / AWS',
    'n8n',
  ],
  education: [
    {
      title: 'Bachelor of Science in Information Technology',
      org: 'Technological Institute of the Philippines – Quezon City',
      dates: '2026–2030 (Expected)',
    },
    {
      school: 'Don Antonio de Zuzuarregui Sr. Memorial Academy (DAZSMA) – Antipolo',
      levels: [
        { title: 'Senior High School – STEM Strand', dates: '2024 – April 2026' },
        { title: 'Junior High School', dates: '2020 – 2024' },
        { title: 'Elementary, Grades 5–6', dates: '2018 – 2020' },
      ],
    },
    {
      title: 'Elementary, Grades 1–4',
      org: 'Smarty Montessori School',
      dates: '2014 – 2018',
    },
  ],
  roles: [
    {
      title: 'Junior Officer & Assistant Secretary',
      org: 'JPCS',
      detail: 'Junior Philippine Computer Society (JPCS), T.I.P. Quezon City',
    },
    {
      title: 'Member',
      org: 'AWS Student Builder Group',
      detail: 'AWS Student Builder Group (T.I.P. QC)',
    },
  ],
  upcomingRoles: [
    {
      title: 'Sponsorship Officer',
      org: 'AWS SBG TIP QC',
      detail: 'Next school year',
    },
  ],
} as const
