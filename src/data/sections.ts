export type SectionId =
  | 'about'
  | 'roles'
  | 'goals'
  | 'projects'
  | 'certs'
  | 'events'
  | 'contact'

export type SectionMeta = {
  id: SectionId
  label: string
  shortLabel: string
}

export const sections: SectionMeta[] = [
  { id: 'about', label: 'About', shortLabel: 'About' },
  { id: 'projects', label: 'Projects', shortLabel: 'Projects' },
  { id: 'roles', label: 'Current Roles', shortLabel: 'Roles' },
  { id: 'goals', label: 'Goals', shortLabel: 'Goals' },
  { id: 'certs', label: '2026 Certs', shortLabel: 'Certs' },
  { id: 'events', label: '2026 Events', shortLabel: 'Events' },
  { id: 'contact', label: 'Contact', shortLabel: 'Contact' },
]

export const projectTabs = [
  { id: 'server', name: 'Home server' },
  { id: 'workspaces', name: 'Workspaces' },
  { id: 'relay', name: 'Relay' },
  { id: 'kumpleto', name: 'Kumpleto PH' },
  { id: 'all', name: 'All projects' },
]

/** Every page in order, for the Next button and for swiping. */
export const steps = sections.flatMap((s) => (s.id === 'projects' ? projectTabs.map((t) => ({ path: `projects/${t.id}`, name: t.name })) : [{ path: s.id as string, name: s.label }]))
