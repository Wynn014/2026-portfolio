export type CertCategory =
  | 'Cisco Networking Academy'
  | 'Cloud & Technical'
  | 'Events & Community'
  | 'Campus & Memberships'

export type Cert = {
  file: string
  title: string
  issuer: string
  date: string
  category: CertCategory
}

export type FeaturedCert = {
  title: string
  issuer: string
  date: string
  status?: string
  file?: string
}

export const featuredCerts: FeaturedCert[] = [
  {
    title: 'JLPT N5',
    issuer: 'Japanese-Language Proficiency Test · sat in Manila',
    date: 'Dec 2026',
    status: 'Results pending',
  },
  {
    file: 'cisco-ndg-linux-unhatched.png',
    title: 'NDG Linux Unhatched',
    issuer: 'Cisco Networking Academy · DICT-ITU DTC Initiative',
    date: 'Oct 2026',
  },
  {
    file: 'cisco-intro-cybersecurity.png',
    title: 'Introduction to Cybersecurity',
    issuer: 'Cisco Networking Academy',
    date: 'Oct 2026',
  },
  {
    file: 'cisco-networking-basics.png',
    title: 'Networking Basics',
    issuer: 'Cisco Networking Academy',
    date: 'Sep 2026',
  },
  {
    file: 'aws-foundations-cloud-essentials.png',
    title: 'AWS Foundations: Getting Started with the AWS Cloud Essentials',
    issuer: 'Amazon Web Services (AWS)',
    date: 'Aug 2026',
  },
]

export const certCategories: CertCategory[] = [
  'Cisco Networking Academy',
  'Cloud & Technical',
  'Events & Community',
  'Campus & Memberships',
]

export const certs: Cert[] = [
  {
    file: 'cisco-getting-started-packet-tracer.png',
    title: 'Getting Started with Cisco Packet Tracer',
    issuer: 'Cisco Networking Academy',
    date: 'Jun 12, 2026',
    category: 'Cisco Networking Academy',
  },
  {
    file: 'cisco-intro-modern-ai.png',
    title: 'Introduction to Modern AI',
    issuer: 'Cisco Networking Academy',
    date: 'Jun 24, 2026',
    category: 'Cisco Networking Academy',
  },
  {
    file: 'cisco-cpp-essentials-1.png',
    title: 'C++ Essentials 1',
    issuer: 'Cisco Networking Academy · C++ Institute',
    date: 'Aug 7, 2026',
    category: 'Cisco Networking Academy',
  },
  {
    file: 'cisco-english-for-it-1.png',
    title: 'English for IT 1',
    issuer: 'Cisco Networking Academy · OpenEDG',
    date: 'Aug 7, 2026',
    category: 'Cisco Networking Academy',
  },
  {
    file: 'cisco-intro-packet-tracer-exam.png',
    title: 'Introduction to Packet Tracer Exam',
    issuer: 'Cisco Networking Academy',
    date: 'Aug 22, 2026',
    category: 'Cisco Networking Academy',
  },
  {
    file: 'cisco-apply-ai-customer-reviews.png',
    title: 'Apply AI: Analyze Customer Reviews',
    issuer: 'Cisco Networking Academy',
    date: 'Aug 22, 2026',
    category: 'Cisco Networking Academy',
  },
  {
    file: 'cisco-intro-data-science.png',
    title: 'Introduction to Data Science',
    issuer: 'Cisco Networking Academy',
    date: 'Sep 4, 2026',
    category: 'Cisco Networking Academy',
  },
  {
    file: 'cisco-it-customer-support-basics.png',
    title: 'IT Customer Support Basics',
    issuer: 'Cisco Networking Academy',
    date: 'Sep 4, 2026',
    category: 'Cisco Networking Academy',
  },
  {
    file: 'cisco-networking-basics.png',
    title: 'Networking Basics',
    issuer: 'Cisco Networking Academy',
    date: 'Sep 27, 2026',
    category: 'Cisco Networking Academy',
  },
  {
    file: 'cisco-intro-cybersecurity.png',
    title: 'Introduction to Cybersecurity',
    issuer: 'Cisco Networking Academy',
    date: 'Oct 8, 2026',
    category: 'Cisco Networking Academy',
  },
  {
    file: 'cisco-ndg-linux-unhatched.png',
    title: 'NDG Linux Unhatched',
    issuer: 'Cisco Networking Academy · DICT-ITU DTC Initiative',
    date: 'Oct 11, 2026',
    category: 'Cisco Networking Academy',
  },
  {
    file: 'aws-foundations-cloud-essentials.png',
    title: 'AWS Foundations: Getting Started with the AWS Cloud Essentials',
    issuer: 'AWS Training & Certification',
    date: 'Aug 7, 2026',
    category: 'Cloud & Technical',
  },
  {
    file: 'aws-sbg-qcu-commit-to-the-cloud.png',
    title: 'Commit to the Cloud: Git, GitHub & AWS Amplify',
    issuer: 'AWS Student Builder Group · QCU',
    date: 'Jul 18, 2026',
    category: 'Cloud & Technical',
  },
  {
    file: 'uniathena-essentials-ms-excel.png',
    title: 'Essentials of MS Excel - Formulas and Functions',
    issuer: 'UniAthena · Cambridge International Qualifications',
    date: 'Sep 4, 2026',
    category: 'Cloud & Technical',
  },
  {
    file: 'manila-devops-event-04.png',
    title: 'DevOps User Group Event 04',
    issuer: 'Manila DevOps User Group · Wankuma Alliance',
    date: 'Sep 19, 2026',
    category: 'Events & Community',
  },
  {
    file: 'manila-devops-event-05.png',
    title: 'Manila DevOps User Group Event 05',
    issuer: 'Manila DevOps User Group · Wankuma Alliance',
    date: 'Oct 24, 2026',
    category: 'Events & Community',
  },
  {
    file: 'jpcs-where-devices-connect-iot.png',
    title: 'Where Devices Connect: Exploring the World of IoT',
    issuer: 'JPCS · TIP QC',
    date: 'Dec 5, 2026',
    category: 'Events & Community',
  },
  {
    file: 'tipqc-math-enhancement-program.png',
    title: 'Math Enhancement Program',
    issuer: 'TIP QC Mathematics and Physics Department',
    date: 'Jul 3, 2026',
    category: 'Campus & Memberships',
  },
]
