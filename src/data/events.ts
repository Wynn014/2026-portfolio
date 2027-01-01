export type EventMode = 'On-site' | 'Online' | 'Hybrid'

export type PortfolioEvent = {
  date: string
  title: string
  place: string
  mode: EventMode
}

export const events: PortfolioEvent[] = [
  {
    date: 'Dec 30',
    title: 'Stellar PH Builder Year-End Party 2026',
    place: 'Stellar Philippines & Rise In, Quezon City',
    mode: 'On-site',
  },
  {
    date: 'Dec 26',
    title: 'n8n Community Workshop: Meta Ads & AI Newsletters with n8n',
    place: 'n8n Community Events, Google Meet',
    mode: 'Online',
  },
  {
    date: 'Dec 20',
    title: 'Your Model Got It Wrong. Now What?',
    place: 'Tutorials Dojo',
    mode: 'Online',
  },
  {
    date: 'Dec 17',
    title: 'Manila AI Agents Build Night',
    place: 'Zero-Ten Park, Makati',
    mode: 'On-site',
  },
  {
    date: 'Dec 17',
    title: 'The PL-300 Playbook: Power BI Study Group & Career Roadmap',
    place: 'Microsoft PH, Makati',
    mode: 'On-site',
  },
  {
    date: 'Dec 12',
    title: 'From Copilot to Coding Agent',
    place: 'Cloud Experts Group',
    mode: 'Hybrid',
  },
  {
    date: 'Dec 10',
    title: 'AI Unwrapped: Agents, Data & Intelligence',
    place: 'Global AI Manila, Microsoft Makati',
    mode: 'Hybrid',
  },
  {
    date: 'Dec 5',
    title: 'Grok Build Manila / Year-End Buildathon',
    place: 'Techno Plaza One, QC',
    mode: 'On-site',
  },
  {
    date: 'Nov 30',
    title: 'Grok Bot x Notion: Manila Build Meetup',
    place: 'BGC',
    mode: 'On-site',
  },
  {
    date: 'Nov 27',
    title: 'Hands-on with Foundry Agents and Foundry IQ',
    place: 'Microsoft PH, Makati',
    mode: 'On-site',
  },
  {
    date: 'Oct 31',
    title: 'Dev Days | MCC PUP',
    place: 'MCC PUP',
    mode: 'Online',
  },
  {
    date: 'Oct 28',
    title: 'Kotlin Beyond Spring: Backend Engineering & AI Agents',
    place: 'F1 Hotel, BGC',
    mode: 'On-site',
  },
  {
    date: 'Oct 24',
    title: 'DevOps User Group Event 05',
    place: 'Shangri-La Plaza, Mandaluyong',
    mode: 'On-site',
  },
  {
    date: 'Oct 20',
    title: 'AWSUG x Manila Apache Kafka',
    place: 'BGC',
    mode: 'On-site',
  },
  {
    date: 'Oct 7',
    title: 'AWS Study Jam: Cloud Practitioner Session #3',
    place: 'AWS SBG NU',
    mode: 'Online',
  },
  {
    date: 'Sep 23',
    title: 'AWS Study Jam: Cloud Practitioner Session #1',
    place: 'AWS SBG NU',
    mode: 'Online',
  },
  {
    date: 'Sep 19',
    title: 'DevOps User Group Event 04',
    place: 'Microsoft PH, Makati',
    mode: 'On-site',
  },
  {
    date: 'Sep 15',
    title: 'Docker Kuala Lumpur, Sept 2026 Meetup',
    place: 'Docker Kuala Lumpur',
    mode: 'Online',
  },
  {
    date: 'Sep 12',
    title: 'WFH Pythonista #25',
    place: 'Python Philippines',
    mode: 'Online',
  },
  {
    date: 'Jul 18',
    title: 'Commit to the Cloud: Git, GitHub & AWS Amplify',
    place: 'AWS SBG QCU',
    mode: 'Online',
  },
]
