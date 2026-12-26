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
  { id: 'roles', label: 'Current Roles', shortLabel: 'Roles' },
  { id: 'goals', label: 'Goals', shortLabel: 'Goals' },
  { id: 'projects', label: 'Projects', shortLabel: 'Projects' },
  { id: 'certs', label: '2026 Certs', shortLabel: 'Certs' },
  { id: 'events', label: '2026 Events', shortLabel: 'Events' },
  { id: 'contact', label: 'Contact', shortLabel: 'Contact' },
]
